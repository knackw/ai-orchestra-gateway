"""
PayPal Webhook Handler for processing payment events.

BILLING-PAYPAL-002: Webhook processing for PayPal events.
"""

import logging
from fastapi import APIRouter, Request, HTTPException, Header
from typing import Optional

from app.services.paypal_service import PayPalService, PayPalConfig

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/webhooks", tags=["webhooks"])


@router.post("/paypal")
async def paypal_webhook(
    request: Request,
    paypal_transmission_id: Optional[str] = Header(None, alias="PAYPAL-TRANSMISSION-ID"),
    paypal_transmission_time: Optional[str] = Header(None, alias="PAYPAL-TRANSMISSION-TIME"),
    paypal_cert_url: Optional[str] = Header(None, alias="PAYPAL-CERT-URL"),
    paypal_auth_algo: Optional[str] = Header(None, alias="PAYPAL-AUTH-ALGO"),
    paypal_transmission_sig: Optional[str] = Header(None, alias="PAYPAL-TRANSMISSION-SIG"),
):
    """
    Handle PayPal webhook events.
    
    Supported events:
    - CHECKOUT.ORDER.APPROVED
    - PAYMENT.CAPTURE.COMPLETED
    - PAYMENT.CAPTURE.REFUNDED
    """
    try:
        # Get raw body for verification
        body = await request.json()
        
        # Verify webhook signature (CRITICAL for security)
        webhook_id = PayPalConfig.get_webhook_id()
        
        if webhook_id and paypal_transmission_id:
            is_valid = await PayPalService.verify_webhook_signature(
                webhook_id=webhook_id,
                transmission_id=paypal_transmission_id,
                transmission_time=paypal_transmission_time or "",
                cert_url=paypal_cert_url or "",
                auth_algo=paypal_auth_algo or "",
                transmission_sig=paypal_transmission_sig or "",
                webhook_event=body
            )
            
            if not is_valid:
                logger.warning("Invalid PayPal webhook signature")
                raise HTTPException(status_code=401, detail="Invalid signature")
        else:
            logger.warning("PayPal webhook verification skipped - missing webhook_id or headers")

        # Extract event type and resource
        event_type = body.get("event_type", "")
        resource = body.get("resource", {})
        
        logger.info(f"PayPal webhook received: {event_type}")

        # Handle different event types
        if event_type == "CHECKOUT.ORDER.APPROVED":
            # Order was approved, capture the payment
            order_id = resource.get("id")
            if order_id:
                capture_result = await PayPalService.capture_order(order_id)
                if capture_result:
                    logger.info(f"Order {order_id} captured successfully")
                else:
                    logger.error(f"Failed to capture order {order_id}")

        elif event_type == "PAYMENT.CAPTURE.COMPLETED":
            # Payment was captured successfully
            # Get order ID from captures
            captures = resource.get("supplementary_data", {}).get("related_ids", {})
            order_id = captures.get("order_id") or resource.get("custom_id")
            
            # Alternative: get from purchase_units
            if not order_id:
                purchase_units = resource.get("purchase_units", [])
                if purchase_units:
                    order_id = purchase_units[0].get("payments", {}).get("captures", [{}])[0].get("custom_id")
            
            if order_id:
                success = await PayPalService.process_payment_captured(order_id)
                if success:
                    logger.info(f"Payment processed for order {order_id}")
                else:
                    logger.error(f"Failed to process payment for order {order_id}")

        elif event_type == "PAYMENT.CAPTURE.REFUNDED":
            # Payment was refunded - handle credit removal
            logger.info("Payment refund received - manual review required")
            # TODO: Implement refund handling if needed

        return {"status": "ok", "event_type": event_type}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"PayPal webhook error: {e}")
        raise HTTPException(status_code=500, detail="Webhook processing failed")
