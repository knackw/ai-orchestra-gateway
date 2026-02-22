"""
Credit Notifications Service for low-credit warnings.

BILLING-NOTIFY-001: Automatic email notifications when credits are low.
"""

import logging
from datetime import datetime, timedelta
from typing import Optional

from pydantic import BaseModel
from app.core.database import get_supabase_client
from app.services.credit_forecast import CreditForecastService

logger = logging.getLogger(__name__)


class NotificationRecord(BaseModel):
    """Record of a sent notification."""
    tenant_id: str
    notification_type: str
    sent_at: datetime
    days_remaining: int
    current_credits: float


class CreditNotificationService:
    """
    Service for sending low-credit notifications.
    
    Trigger conditions:
    - < 20% of original credits
    - < 7 days until credits exhausted
    - < 100 credits absolute
    
    Throttling:
    - Max 1 email per 3 days per tenant
    """

    THROTTLE_DAYS = 3
    CRITICAL_DAYS = 7
    CRITICAL_CREDITS = 100
    CRITICAL_PERCENTAGE = 0.20

    @staticmethod
    async def should_send_notification(tenant_id: str) -> bool:
        """
        Check if a notification should be sent to a tenant.
        
        Respects throttling rules (max 1 email per 3 days).
        """
        client = get_supabase_client(use_service_role=True)

        try:
            # Check last notification sent
            three_days_ago = (datetime.utcnow() - timedelta(days=CreditNotificationService.THROTTLE_DAYS)).isoformat()

            response = client.table("credit_notifications").select(
                "id, sent_at"
            ).eq(
                "tenant_id", tenant_id
            ).eq(
                "notification_type", "low_credits"
            ).gte(
                "sent_at", three_days_ago
            ).limit(1).execute()

            if response.data and len(response.data) > 0:
                logger.info(f"Notification throttled for tenant {tenant_id}")
                return False

            return True

        except Exception as e:
            logger.error(f"Error checking notification status: {e}")
            return False  # Fail safe - don't spam

    @staticmethod
    async def record_notification(
        tenant_id: str,
        notification_type: str,
        days_remaining: int,
        current_credits: float
    ) -> None:
        """Record that a notification was sent."""
        client = get_supabase_client(use_service_role=True)

        try:
            client.table("credit_notifications").insert({
                "tenant_id": tenant_id,
                "notification_type": notification_type,
                "days_remaining": days_remaining,
                "current_credits": current_credits,
                "sent_at": datetime.utcnow().isoformat(),
            }).execute()

        except Exception as e:
            logger.error(f"Error recording notification: {e}")

    @staticmethod
    async def send_low_credit_email(
        email: str,
        name: str,
        days_remaining: int,
        current_credits: float,
        forecast_date: Optional[str] = None
    ) -> bool:
        """
        Send low-credit warning email.
        
        Uses Resend API (already configured in the project).
        """
        try:
            # Import here to avoid circular imports
            from app.core.email import send_email

            is_critical = days_remaining <= 3

            subject = (
                "⚠️ Achtung: Guthaben fast aufgebraucht!"
                if is_critical
                else "📊 Ihr Guthaben wird knapp"
            )

            # Build email content
            html_content = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <style>
                    body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }}
                    .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                    .header {{ background: {'#dc2626' if is_critical else '#f59e0b'}; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }}
                    .content {{ background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }}
                    .stats {{ display: flex; gap: 20px; margin: 20px 0; }}
                    .stat {{ background: white; padding: 15px; border-radius: 8px; text-align: center; flex: 1; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                    .stat-value {{ font-size: 24px; font-weight: bold; color: {'#dc2626' if is_critical else '#f59e0b'}; }}
                    .stat-label {{ font-size: 12px; color: #6b7280; }}
                    .cta {{ display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 20px; }}
                    .footer {{ text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }}
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>{'⚠️ Kritisch!' if is_critical else '📊 Hinweis'}</h1>
                        <p>Ihr AI Orchestra Gateway Guthaben wird knapp</p>
                    </div>
                    <div class="content">
                        <p>Hallo {name},</p>
                        
                        <p>{'<strong>Achtung!</strong> ' if is_critical else ''}Basierend auf Ihrem aktuellen Verbrauch reicht Ihr Guthaben noch für etwa <strong>{days_remaining} Tage</strong>.</p>
                        
                        <div class="stats">
                            <div class="stat">
                                <div class="stat-value">{int(current_credits):,}</div>
                                <div class="stat-label">Aktuelle Credits</div>
                            </div>
                            <div class="stat">
                                <div class="stat-value">{days_remaining}</div>
                                <div class="stat-label">Tage verbleibend</div>
                            </div>
                        </div>
                        
                        {f'<p>Voraussichtliches Leer-Datum: <strong>{forecast_date}</strong></p>' if forecast_date else ''}
                        
                        <p>Um Unterbrechungen Ihrer AI-Services zu vermeiden, empfehlen wir Ihnen, Ihr Guthaben rechtzeitig aufzuladen.</p>
                        
                        <center>
                            <a href="https://app.kihub.app/dashboard/billing" class="cta">
                                💳 Jetzt aufladen
                            </a>
                        </center>
                    </div>
                    <div class="footer">
                        <p>AI Orchestra Gateway | kihub.app</p>
                        <p>Sie erhalten diese E-Mail, weil Ihr Guthaben einen kritischen Stand erreicht hat.</p>
                    </div>
                </div>
            </body>
            </html>
            """

            text_content = f"""
Hallo {name},

{'ACHTUNG! ' if is_critical else ''}Basierend auf Ihrem aktuellen Verbrauch reicht Ihr Guthaben noch für etwa {days_remaining} Tage.

Aktuelle Credits: {int(current_credits):,}
Tage verbleibend: {days_remaining}
{f'Voraussichtliches Leer-Datum: {forecast_date}' if forecast_date else ''}

Um Unterbrechungen Ihrer AI-Services zu vermeiden, laden Sie Ihr Guthaben auf:
https://app.kihub.app/dashboard/billing

---
AI Orchestra Gateway | kihub.app
"""

            result = await send_email(
                to=email,
                subject=subject,
                html=html_content,
                text=text_content
            )

            return result

        except Exception as e:
            logger.error(f"Error sending low credit email: {e}")
            return False

    @staticmethod
    async def process_low_credit_notifications() -> int:
        """
        Process all tenants and send notifications as needed.
        
        This should be called by a daily cron job (e.g., 09:00 UTC).
        
        Returns:
            Number of notifications sent
        """
        logger.info("Starting low credit notification processing...")

        try:
            # Get all tenants with low credits
            low_credit_tenants = await CreditForecastService.get_low_credit_tenants(
                threshold_days=CreditNotificationService.CRITICAL_DAYS
            )

            notifications_sent = 0

            for tenant in low_credit_tenants:
                tenant_id = tenant["tenant_id"]
                email = tenant.get("email")

                if not email:
                    logger.warning(f"No email for tenant {tenant_id}, skipping")
                    continue

                # Check throttling
                should_send = await CreditNotificationService.should_send_notification(tenant_id)

                if not should_send:
                    continue

                # Send notification
                success = await CreditNotificationService.send_low_credit_email(
                    email=email,
                    name=tenant.get("name", "Kunde"),
                    days_remaining=tenant["days_remaining"],
                    current_credits=tenant["credits"],
                    forecast_date=tenant.get("forecast_date")
                )

                if success:
                    # Record notification
                    await CreditNotificationService.record_notification(
                        tenant_id=tenant_id,
                        notification_type="low_credits",
                        days_remaining=tenant["days_remaining"],
                        current_credits=tenant["credits"]
                    )
                    notifications_sent += 1
                    logger.info(f"Sent low credit notification to {email}")

            logger.info(f"Low credit processing complete: {notifications_sent} notifications sent")
            return notifications_sent

        except Exception as e:
            logger.error(f"Error processing low credit notifications: {e}")
            return 0
