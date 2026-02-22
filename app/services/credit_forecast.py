"""
Credit Forecast Service for predicting when credits will be exhausted.

BILLING-PROGNOSE-001: Calculate credit forecast based on usage history.
"""

import logging
from datetime import datetime, timedelta
from typing import Optional
from pydantic import BaseModel

from app.core.database import get_supabase_client

logger = logging.getLogger(__name__)


class CreditForecast(BaseModel):
    """Credit forecast response model."""
    days_remaining: int
    forecast_date: Optional[str]  # ISO date when credits run out
    daily_average: float
    current_balance: float
    confidence: float  # 0-1 based on data availability
    status: str  # "healthy", "warning", "critical"


class CreditForecastService:
    """Service for calculating credit usage forecasts."""

    @staticmethod
    async def calculate_forecast(tenant_id: str) -> CreditForecast:
        """
        Calculate credit forecast for a tenant.

        Uses weighted average of last 30 days, with more recent days
        weighted more heavily for accurate predictions.

        Args:
            tenant_id: UUID of the tenant

        Returns:
            CreditForecast with days remaining and confidence score
        """
        client = get_supabase_client(use_service_role=True)

        try:
            # Get current credit balance
            tenant_response = client.table("tenants").select(
                "credits, name"
            ).eq("id", tenant_id).single().execute()

            if not tenant_response.data:
                logger.warning(f"Tenant not found: {tenant_id}")
                return CreditForecast(
                    days_remaining=0,
                    forecast_date=None,
                    daily_average=0,
                    current_balance=0,
                    confidence=0,
                    status="critical"
                )

            current_balance = tenant_response.data.get("credits", 0)

            # Get usage history for the last 30 days
            thirty_days_ago = (datetime.utcnow() - timedelta(days=30)).isoformat()

            usage_response = client.table("usage_logs").select(
                "credits_used, created_at"
            ).eq(
                "tenant_id", tenant_id
            ).gte(
                "created_at", thirty_days_ago
            ).execute()

            usage_data = usage_response.data or []

            if not usage_data:
                # No usage data - return maximum days
                return CreditForecast(
                    days_remaining=365,  # Assume 1 year if no usage
                    forecast_date=None,
                    daily_average=0,
                    current_balance=current_balance,
                    confidence=0.1,  # Low confidence
                    status="healthy"
                )

            # Calculate weighted daily average
            daily_usage: dict[str, float] = {}

            for usage in usage_data:
                date_str = usage["created_at"][:10]  # YYYY-MM-DD
                credits = usage.get("credits_used", 0)
                daily_usage[date_str] = daily_usage.get(date_str, 0) + credits

            if not daily_usage:
                return CreditForecast(
                    days_remaining=365,
                    forecast_date=None,
                    daily_average=0,
                    current_balance=current_balance,
                    confidence=0.1,
                    status="healthy"
                )

            # Sort dates and apply exponential weighting (newer = heavier)
            sorted_dates = sorted(daily_usage.keys())
            total_weighted = 0.0
            total_weight = 0.0

            for i, date in enumerate(sorted_dates):
                # Weight increases exponentially for more recent dates
                weight = 2 ** (i / len(sorted_dates))
                total_weighted += daily_usage[date] * weight
                total_weight += weight

            daily_average = total_weighted / total_weight if total_weight > 0 else 0

            # Calculate days remaining
            if daily_average <= 0:
                days_remaining = 365
                forecast_date = None
            else:
                days_remaining = int(current_balance / daily_average)
                forecast_date = (datetime.utcnow() + timedelta(days=days_remaining)).strftime("%Y-%m-%d")

            # Calculate confidence based on data points
            data_points = len(daily_usage)
            confidence = min(1.0, data_points / 14)  # Full confidence at 14+ days of data

            # Determine status
            if days_remaining > 30:
                status = "healthy"
            elif days_remaining > 7:
                status = "warning"
            else:
                status = "critical"

            logger.info(
                f"Credit forecast for tenant {tenant_id}: "
                f"{days_remaining} days remaining, "
                f"avg {daily_average:.2f}/day, "
                f"confidence {confidence:.2f}"
            )

            return CreditForecast(
                days_remaining=days_remaining,
                forecast_date=forecast_date,
                daily_average=round(daily_average, 2),
                current_balance=current_balance,
                confidence=round(confidence, 2),
                status=status
            )

        except Exception as e:
            logger.error(f"Error calculating credit forecast: {e}")
            return CreditForecast(
                days_remaining=0,
                forecast_date=None,
                daily_average=0,
                current_balance=0,
                confidence=0,
                status="critical"
            )

    @staticmethod
    async def get_low_credit_tenants(threshold_days: int = 7) -> list[dict]:
        """
        Get all tenants with low credit (running out within threshold_days).

        Used for sending low-credit warning notifications.

        Args:
            threshold_days: Days threshold for "low credit" status

        Returns:
            List of tenant dicts with credit info
        """
        client = get_supabase_client(use_service_role=True)

        try:
            # Get all active tenants
            tenants_response = client.table("tenants").select(
                "id, name, credits, email"
            ).eq("is_active", True).execute()

            low_credit_tenants = []

            for tenant in tenants_response.data or []:
                forecast = await CreditForecastService.calculate_forecast(tenant["id"])

                if forecast.days_remaining <= threshold_days:
                    low_credit_tenants.append({
                        "tenant_id": tenant["id"],
                        "name": tenant["name"],
                        "email": tenant.get("email"),
                        "credits": tenant["credits"],
                        "days_remaining": forecast.days_remaining,
                        "forecast_date": forecast.forecast_date,
                        "status": forecast.status,
                    })

            return low_credit_tenants

        except Exception as e:
            logger.error(f"Error getting low credit tenants: {e}")
            return []
