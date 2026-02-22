"""
PayPal Integration Service for credit purchases.

BILLING-PAYPAL-001: OAuth2 Setup
BILLING-PAYPAL-002: Webhook Handler
BILLING-PAYPAL-003: Credit Update on Payment
"""

import logging
import hmac
import hashlib
import json
from datetime import datetime
from typing import Optional
from pydantic import BaseModel
import httpx

from app.core.config import settings
from app.core.database import get_supabase_client

logger = logging.getLogger(__name__)


class PayPalConfig:
    """PayPal API configuration."""
    
    # Environment-aware URLs
    SANDBOX_BASE_URL = "https://api-m.sandbox.paypal.com"
    LIVE_BASE_URL = "https://api-m.paypal.com"
    
    @classmethod
    def get_base_url(cls) -> str:
        """Get the appropriate base URL based on environment."""
        if getattr(settings, 'PAYPAL_SANDBOX', True):
            return cls.SANDBOX_BASE_URL
        return cls.LIVE_BASE_URL
    
    @classmethod
    def get_client_id(cls) -> str:
        return getattr(settings, 'PAYPAL_CLIENT_ID', '')
    
    @classmethod
    def get_client_secret(cls) -> str:
        return getattr(settings, 'PAYPAL_CLIENT_SECRET', '')
    
    @classmethod
    def get_webhook_id(cls) -> str:
        return getattr(settings, 'PAYPAL_WEBHOOK_ID', '')


class PayPalOrder(BaseModel):
    """PayPal order model."""
    id: str
    status: str
    amount: float
    currency: str
    tenant_id: str
    credits_to_add: int
    created_at: datetime


class PayPalService:
    """Service for PayPal payment operations."""

    # Credit packages (amount in EUR -> credits)
    CREDIT_PACKAGES = {
        9.99: 1000,
        24.99: 3000,
        49.99: 7500,
        99.99: 20000,
    }

    @staticmethod
    async def get_access_token() -> Optional[str]:
        """
        Get PayPal OAuth2 access token.
        
        Returns:
            Access token string or None if failed
        """
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{PayPalConfig.get_base_url()}/v1/oauth2/token",
                    auth=(PayPalConfig.get_client_id(), PayPalConfig.get_client_secret()),
                    data={"grant_type": "client_credentials"},
                    headers={"Content-Type": "application/x-www-form-urlencoded"}
                )
                
                if response.status_code == 200:
                    data = response.json()
                    return data.get("access_token")
                else:
                    logger.error(f"PayPal auth failed: {response.status_code} - {response.text}")
                    return None
                    
        except Exception as e:
            logger.error(f"PayPal auth error: {e}")
            return None

    @staticmethod
    async def create_order(
        tenant_id: str,
        amount: float,
        currency: str = "EUR"
    ) -> Optional[dict]:
        """
        Create a PayPal checkout order.
        
        Args:
            tenant_id: Tenant making the purchase
            amount: Amount in currency
            currency: Currency code (default EUR)
            
        Returns:
            Order data with approval URL or None
        """
        access_token = await PayPalService.get_access_token()
        if not access_token:
            return None

        # Calculate credits based on amount
        credits_to_add = PayPalService.CREDIT_PACKAGES.get(amount, int(amount * 100))

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{PayPalConfig.get_base_url()}/v2/checkout/orders",
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {access_token}",
                    },
                    json={
                        "intent": "CAPTURE",
                        "purchase_units": [{
                            "amount": {
                                "currency_code": currency,
                                "value": f"{amount:.2f}"
                            },
                            "description": f"AI Orchestra Gateway - {credits_to_add:,} Credits",
                            "custom_id": tenant_id,  # Store tenant_id for webhook
                        }],
                        "application_context": {
                            "brand_name": "AI Orchestra Gateway",
                            "landing_page": "BILLING",
                            "user_action": "PAY_NOW",
                            "return_url": f"{settings.FRONTEND_URL}/dashboard/billing?success=true",
                            "cancel_url": f"{settings.FRONTEND_URL}/dashboard/billing?cancelled=true",
                        }
                    }
                )

                if response.status_code in (200, 201):
                    order_data = response.json()
                    
                    # Store order in database for tracking
                    await PayPalService._store_pending_order(
                        order_id=order_data["id"],
                        tenant_id=tenant_id,
                        amount=amount,
                        currency=currency,
                        credits=credits_to_add
                    )
                    
                    # Find approval URL
                    approval_url = None
                    for link in order_data.get("links", []):
                        if link.get("rel") == "approve":
                            approval_url = link.get("href")
                            break
                    
                    return {
                        "order_id": order_data["id"],
                        "status": order_data["status"],
                        "approval_url": approval_url,
                        "credits": credits_to_add,
                    }
                else:
                    logger.error(f"PayPal order creation failed: {response.status_code} - {response.text}")
                    return None

        except Exception as e:
            logger.error(f"PayPal order creation error: {e}")
            return None

    @staticmethod
    async def capture_order(order_id: str) -> Optional[dict]:
        """
        Capture (finalize) a PayPal order after approval.
        
        Args:
            order_id: PayPal order ID
            
        Returns:
            Captured order data or None
        """
        access_token = await PayPalService.get_access_token()
        if not access_token:
            return None

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{PayPalConfig.get_base_url()}/v2/checkout/orders/{order_id}/capture",
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {access_token}",
                    }
                )

                if response.status_code in (200, 201):
                    return response.json()
                else:
                    logger.error(f"PayPal capture failed: {response.status_code} - {response.text}")
                    return None

        except Exception as e:
            logger.error(f"PayPal capture error: {e}")
            return None

    @staticmethod
    async def verify_webhook_signature(
        webhook_id: str,
        transmission_id: str,
        transmission_time: str,
        cert_url: str,
        auth_algo: str,
        transmission_sig: str,
        webhook_event: dict
    ) -> bool:
        """
        Verify PayPal webhook signature.
        
        This is CRITICAL for security - never process webhooks without verification.
        """
        access_token = await PayPalService.get_access_token()
        if not access_token:
            return False

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{PayPalConfig.get_base_url()}/v1/notifications/verify-webhook-signature",
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {access_token}",
                    },
                    json={
                        "auth_algo": auth_algo,
                        "cert_url": cert_url,
                        "transmission_id": transmission_id,
                        "transmission_sig": transmission_sig,
                        "transmission_time": transmission_time,
                        "webhook_id": webhook_id,
                        "webhook_event": webhook_event,
                    }
                )

                if response.status_code == 200:
                    data = response.json()
                    return data.get("verification_status") == "SUCCESS"
                else:
                    logger.warning(f"Webhook verification failed: {response.status_code}")
                    return False

        except Exception as e:
            logger.error(f"Webhook verification error: {e}")
            return False

    @staticmethod
    async def process_payment_captured(order_id: str) -> bool:
        """
        Process a successful payment - add credits to tenant.
        
        BILLING-PAYPAL-003: Credit Update on Payment
        
        Args:
            order_id: PayPal order ID
            
        Returns:
            True if credits were added successfully
        """
        client = get_supabase_client(use_service_role=True)

        try:
            # Get pending order from database
            response = client.table("paypal_orders").select(
                "*"
            ).eq("order_id", order_id).single().execute()

            if not response.data:
                logger.error(f"Order not found: {order_id}")
                return False

            order = response.data
            tenant_id = order["tenant_id"]
            credits_to_add = order["credits_to_add"]

            # Check if already processed
            if order.get("status") == "completed":
                logger.warning(f"Order already processed: {order_id}")
                return True

            # Add credits to tenant
            from app.services.billing import BillingService
            
            # Get current license key for tenant
            license_response = client.table("licenses").select(
                "key"
            ).eq("tenant_id", tenant_id).eq("is_active", True).limit(1).execute()

            if license_response.data:
                license_key = license_response.data[0]["key"]
                await BillingService.add_credits(license_key, credits_to_add)
            else:
                # Fallback: Direct update
                client.table("tenants").update({
                    "credits": client.raw(f"credits + {credits_to_add}")
                }).eq("id", tenant_id).execute()

            # Update order status
            client.table("paypal_orders").update({
                "status": "completed",
                "completed_at": datetime.utcnow().isoformat(),
            }).eq("order_id", order_id).execute()

            # Create audit log
            client.table("credit_transactions").insert({
                "tenant_id": tenant_id,
                "amount": credits_to_add,
                "type": "purchase",
                "source": "paypal",
                "reference_id": order_id,
                "description": f"PayPal purchase - {credits_to_add:,} credits",
            }).execute()

            logger.info(f"Added {credits_to_add} credits to tenant {tenant_id} via PayPal order {order_id}")

            # Send confirmation email
            await PayPalService._send_confirmation_email(tenant_id, credits_to_add, order)

            return True

        except Exception as e:
            logger.error(f"Error processing payment: {e}")
            return False

    @staticmethod
    async def _store_pending_order(
        order_id: str,
        tenant_id: str,
        amount: float,
        currency: str,
        credits: int
    ) -> None:
        """Store a pending order in the database."""
        client = get_supabase_client(use_service_role=True)

        try:
            client.table("paypal_orders").insert({
                "order_id": order_id,
                "tenant_id": tenant_id,
                "amount": amount,
                "currency": currency,
                "credits_to_add": credits,
                "status": "pending",
                "created_at": datetime.utcnow().isoformat(),
            }).execute()

        except Exception as e:
            logger.error(f"Error storing pending order: {e}")

    @staticmethod
    async def _send_confirmation_email(
        tenant_id: str,
        credits: int,
        order: dict
    ) -> None:
        """Send payment confirmation email."""
        client = get_supabase_client(use_service_role=True)

        try:
            # Get tenant email
            response = client.table("tenants").select(
                "email, name"
            ).eq("id", tenant_id).single().execute()

            if not response.data or not response.data.get("email"):
                return

            from app.core.email import send_email

            await send_email(
                to=response.data["email"],
                subject=f"✅ Zahlung erfolgreich - {credits:,} Credits hinzugefügt",
                html=f"""
                <p>Hallo {response.data.get('name', 'Kunde')},</p>
                <p>Vielen Dank für Ihren Kauf!</p>
                <p><strong>{credits:,} Credits</strong> wurden Ihrem Konto gutgeschrieben.</p>
                <p>Betrag: {order.get('amount', 0):.2f} {order.get('currency', 'EUR')}</p>
                <p>Bestellung: {order.get('order_id')}</p>
                <p><a href="https://app.kihub.app/dashboard/billing">Zum Dashboard</a></p>
                """,
                text=f"Vielen Dank für Ihren Kauf! {credits:,} Credits wurden gutgeschrieben."
            )

        except Exception as e:
            logger.error(f"Error sending confirmation email: {e}")
