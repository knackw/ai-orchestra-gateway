"""
Website Analytics API - Real-time and historical visitor tracking.

Provides endpoints for:
- Recording pageviews and events (from tracking script)
- Querying real-time visitors
- Historical analytics data (daily stats, charts)
- Goal tracking and conversions
- Export functionality

All data is DSGVO-konform: No cookies, no IP storage, anonymized geolocation.
"""

import logging
import hashlib
import secrets
from datetime import datetime, date, timedelta
from typing import Optional, List
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Request, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.core.security import get_supabase_client
from app.core.admin_auth import get_admin_user
from app.core.rbac import UserRole

logger = logging.getLogger(__name__)

router = APIRouter()


# =============================================================================
# Pydantic Models
# =============================================================================

class TrackPageviewRequest(BaseModel):
    """Request to track a pageview (from client-side script)."""
    session_id: str = Field(..., description="Anonymous session identifier")
    page_url: str = Field(..., description="Full page URL")
    page_path: str = Field(..., description="Page path without domain")
    page_title: Optional[str] = Field(None, description="Page title")
    referrer_url: Optional[str] = Field(None, description="Referrer URL")

    # Optional visitor info (collected from browser)
    screen_width: Optional[int] = None
    screen_height: Optional[int] = None

    # UTM parameters
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    utm_term: Optional[str] = None
    utm_content: Optional[str] = None


class TrackEventRequest(BaseModel):
    """Request to track a custom event."""
    session_id: str = Field(..., description="Session identifier")
    event_name: str = Field(..., description="Event name (e.g., 'signup_started')")
    event_category: Optional[str] = Field(None, description="Event category")
    event_data: Optional[dict] = Field(None, description="Additional event data")
    page_path: Optional[str] = Field(None, description="Page where event occurred")


class SessionInfo(BaseModel):
    """Session information for analytics."""
    session_id: str
    country_code: Optional[str]
    device_type: Optional[str]
    browser: Optional[str]
    os: Optional[str]
    referrer_domain: Optional[str]
    pageview_count: int
    first_seen_at: datetime
    last_seen_at: datetime


class RealtimeVisitor(BaseModel):
    """Real-time active visitor."""
    session_id: str
    current_page_path: str
    country_code: Optional[str]
    device_type: Optional[str]
    last_activity_at: datetime


class DailyStatsResponse(BaseModel):
    """Daily aggregated statistics."""
    stat_date: date
    total_sessions: int
    unique_visitors: int
    total_pageviews: int
    avg_session_duration_seconds: int
    avg_pages_per_session: float
    bounce_rate: float
    desktop_sessions: int
    mobile_sessions: int
    tablet_sessions: int
    top_pages: Optional[List[dict]]
    top_referrers: Optional[List[dict]]
    top_countries: Optional[List[dict]]
    top_browsers: Optional[List[dict]]


class AnalyticsSummary(BaseModel):
    """Analytics summary for dashboard."""
    # Current period
    visitors_today: int
    pageviews_today: int
    avg_session_duration_today: int
    bounce_rate_today: float

    # Comparison with previous period
    visitors_change_percent: float
    pageviews_change_percent: float

    # Real-time
    active_visitors_now: int

    # Top data
    top_pages_today: List[dict]
    top_referrers_today: List[dict]
    top_countries_today: List[dict]


class GoalConversion(BaseModel):
    """Goal conversion data."""
    goal_id: str
    goal_name: str
    conversions_today: int
    conversions_total: int
    conversion_rate: float


# =============================================================================
# Helper Functions
# =============================================================================

def parse_user_agent(user_agent: str) -> dict:
    """Parse user agent string to extract browser, OS, and device type."""
    ua_lower = user_agent.lower()

    # Device type
    if "mobile" in ua_lower or "android" in ua_lower and "mobile" in ua_lower:
        device_type = "mobile"
    elif "tablet" in ua_lower or "ipad" in ua_lower:
        device_type = "tablet"
    else:
        device_type = "desktop"

    # Browser
    if "edg" in ua_lower:
        browser = "Edge"
    elif "chrome" in ua_lower:
        browser = "Chrome"
    elif "firefox" in ua_lower:
        browser = "Firefox"
    elif "safari" in ua_lower:
        browser = "Safari"
    elif "opera" in ua_lower or "opr" in ua_lower:
        browser = "Opera"
    else:
        browser = "Other"

    # OS
    if "windows" in ua_lower:
        os_name = "Windows"
    elif "mac os" in ua_lower or "macos" in ua_lower:
        os_name = "macOS"
    elif "linux" in ua_lower:
        os_name = "Linux"
    elif "android" in ua_lower:
        os_name = "Android"
    elif "ios" in ua_lower or "iphone" in ua_lower or "ipad" in ua_lower:
        os_name = "iOS"
    else:
        os_name = "Other"

    return {
        "device_type": device_type,
        "browser": browser,
        "os": os_name
    }


def extract_domain(url: Optional[str]) -> Optional[str]:
    """Extract domain from URL."""
    if not url:
        return None
    try:
        from urllib.parse import urlparse
        parsed = urlparse(url)
        return parsed.netloc or None
    except Exception:
        return None


def generate_session_hash(request: Request) -> str:
    """
    Generate an anonymous session hash based on non-identifying factors.
    DSGVO-konform: No IP address stored, only used for hashing.
    """
    # Use a combination of factors that provide reasonable uniqueness
    # without being personally identifiable
    factors = [
        request.headers.get("user-agent", ""),
        request.headers.get("accept-language", ""),
        str(date.today()),  # Daily rotation for privacy
    ]

    combined = "|".join(factors)
    return hashlib.sha256(combined.encode()).hexdigest()[:32]


# =============================================================================
# Tracking Endpoints (Public - for client-side script)
# =============================================================================

@router.post("/track/pageview")
async def track_pageview(
    data: TrackPageviewRequest,
    request: Request
):
    """
    Track a pageview from the client-side script.

    This endpoint is public and rate-limited to prevent abuse.
    No authentication required as it's called from visitor browsers.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        # Parse user agent
        user_agent = request.headers.get("user-agent", "")
        ua_info = parse_user_agent(user_agent)

        # Extract referrer domain
        referrer_domain = extract_domain(data.referrer_url)

        # Check if session exists
        existing = client.table("analytics_sessions").select("id, pageview_count").eq(
            "session_id", data.session_id
        ).execute()

        now = datetime.utcnow().isoformat()

        if existing.data:
            # Update existing session
            session_record = existing.data[0]
            client.table("analytics_sessions").update({
                "last_seen_at": now,
                "pageview_count": session_record["pageview_count"] + 1,
                "is_bounced": False  # More than 1 pageview = not bounced
            }).eq("session_id", data.session_id).execute()
        else:
            # Create new session
            session_data = {
                "session_id": data.session_id,
                "device_type": ua_info["device_type"],
                "browser": ua_info["browser"],
                "os": ua_info["os"],
                "screen_width": data.screen_width,
                "screen_height": data.screen_height,
                "referrer_url": data.referrer_url,
                "referrer_domain": referrer_domain,
                "utm_source": data.utm_source,
                "utm_medium": data.utm_medium,
                "utm_campaign": data.utm_campaign,
                "utm_term": data.utm_term,
                "utm_content": data.utm_content,
                "first_seen_at": now,
                "last_seen_at": now,
                "pageview_count": 1,
                "is_bounced": True
            }
            client.table("analytics_sessions").insert(session_data).execute()

        # Record pageview
        pageview_data = {
            "session_id": data.session_id,
            "page_url": data.page_url,
            "page_path": data.page_path,
            "page_title": data.page_title,
            "entered_at": now
        }
        client.table("analytics_pageviews").insert(pageview_data).execute()

        # Update real-time tracking
        realtime_data = {
            "session_id": data.session_id,
            "current_page_path": data.page_path,
            "device_type": ua_info["device_type"],
            "last_activity_at": now
        }
        client.table("analytics_realtime").upsert(
            realtime_data,
            on_conflict="session_id"
        ).execute()

        return {"success": True}

    except Exception as e:
        logger.error(f"Error tracking pageview: {e}")
        # Don't expose errors to client
        return {"success": True}


@router.post("/track/event")
async def track_event(data: TrackEventRequest):
    """
    Track a custom event from the client-side script.

    Events can be: signup_started, signup_completed, cta_click, etc.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        event_data = {
            "session_id": data.session_id,
            "event_name": data.event_name,
            "event_category": data.event_category,
            "event_data": data.event_data,
            "page_path": data.page_path,
            "created_at": datetime.utcnow().isoformat()
        }
        client.table("analytics_events").insert(event_data).execute()

        # Check for goal conversions
        goals_response = client.table("analytics_goals").select("*").eq(
            "goal_type", "event"
        ).eq("event_name", data.event_name).eq("is_active", True).execute()

        for goal in goals_response.data or []:
            # Record conversion (ignore if already converted)
            try:
                client.table("analytics_goal_conversions").insert({
                    "goal_id": goal["id"],
                    "session_id": data.session_id,
                    "conversion_value": goal.get("value_per_conversion", 0)
                }).execute()
            except Exception:
                # Likely duplicate, ignore
                pass

        return {"success": True}

    except Exception as e:
        logger.error(f"Error tracking event: {e}")
        return {"success": True}


# =============================================================================
# Admin Analytics Endpoints (Protected)
# =============================================================================

@router.get("/website/summary")
async def get_analytics_summary(
    admin_user: UserRole = Depends(get_admin_user)
) -> AnalyticsSummary:
    """
    Get analytics summary for the dashboard.

    Returns key metrics for today with comparison to yesterday.
    """
    client = get_supabase_client(use_service_role=True)

    today = date.today()
    yesterday = today - timedelta(days=1)
    today_str = today.isoformat()
    yesterday_str = yesterday.isoformat()

    try:
        # Get today's stats
        today_sessions = client.table("analytics_sessions").select(
            "id", count="exact"
        ).gte("created_at", today_str).execute()

        today_pageviews = client.table("analytics_pageviews").select(
            "id", count="exact"
        ).gte("created_at", today_str).execute()

        # Get yesterday's stats for comparison
        yesterday_sessions = client.table("analytics_sessions").select(
            "id", count="exact"
        ).gte("created_at", yesterday_str).lt("created_at", today_str).execute()

        yesterday_pageviews = client.table("analytics_pageviews").select(
            "id", count="exact"
        ).gte("created_at", yesterday_str).lt("created_at", today_str).execute()

        # Get active visitors (last 5 minutes)
        five_min_ago = (datetime.utcnow() - timedelta(minutes=5)).isoformat()
        active_visitors = client.table("analytics_realtime").select(
            "id", count="exact"
        ).gte("last_activity_at", five_min_ago).execute()

        # Get top pages today
        top_pages_response = client.table("analytics_pageviews").select(
            "page_path"
        ).gte("created_at", today_str).execute()

        page_counts: dict = {}
        for pv in top_pages_response.data or []:
            path = pv["page_path"]
            page_counts[path] = page_counts.get(path, 0) + 1

        top_pages = sorted(
            [{"path": k, "views": v} for k, v in page_counts.items()],
            key=lambda x: x["views"],
            reverse=True
        )[:5]

        # Get top referrers today
        referrers_response = client.table("analytics_sessions").select(
            "referrer_domain"
        ).gte("created_at", today_str).not_.is_("referrer_domain", "null").execute()

        referrer_counts: dict = {}
        for s in referrers_response.data or []:
            domain = s["referrer_domain"]
            if domain:
                referrer_counts[domain] = referrer_counts.get(domain, 0) + 1

        top_referrers = sorted(
            [{"domain": k, "count": v} for k, v in referrer_counts.items()],
            key=lambda x: x["count"],
            reverse=True
        )[:5]

        # Get top countries today
        countries_response = client.table("analytics_sessions").select(
            "country_code"
        ).gte("created_at", today_str).not_.is_("country_code", "null").execute()

        country_counts: dict = {}
        for s in countries_response.data or []:
            code = s["country_code"]
            if code:
                country_counts[code] = country_counts.get(code, 0) + 1

        top_countries = sorted(
            [{"code": k, "count": v} for k, v in country_counts.items()],
            key=lambda x: x["count"],
            reverse=True
        )[:5]

        # Calculate metrics
        visitors_today = today_sessions.count or 0
        visitors_yesterday = yesterday_sessions.count or 0
        pageviews_today = today_pageviews.count or 0
        pageviews_yesterday = yesterday_pageviews.count or 0

        visitors_change = 0.0
        if visitors_yesterday > 0:
            visitors_change = ((visitors_today - visitors_yesterday) / visitors_yesterday) * 100

        pageviews_change = 0.0
        if pageviews_yesterday > 0:
            pageviews_change = ((pageviews_today - pageviews_yesterday) / pageviews_yesterday) * 100

        # Get bounce rate
        bounced = client.table("analytics_sessions").select(
            "id", count="exact"
        ).gte("created_at", today_str).eq("is_bounced", True).execute()

        bounce_rate = 0.0
        if visitors_today > 0:
            bounce_rate = ((bounced.count or 0) / visitors_today) * 100

        return AnalyticsSummary(
            visitors_today=visitors_today,
            pageviews_today=pageviews_today,
            avg_session_duration_today=0,  # Would need to calculate from session durations
            bounce_rate_today=round(bounce_rate, 1),
            visitors_change_percent=round(visitors_change, 1),
            pageviews_change_percent=round(pageviews_change, 1),
            active_visitors_now=active_visitors.count or 0,
            top_pages_today=top_pages,
            top_referrers_today=top_referrers,
            top_countries_today=top_countries
        )

    except Exception as e:
        logger.error(f"Error getting analytics summary: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/realtime")
async def get_realtime_visitors(
    admin_user: UserRole = Depends(get_admin_user)
) -> List[RealtimeVisitor]:
    """
    Get currently active visitors (last 5 minutes).
    """
    client = get_supabase_client(use_service_role=True)

    try:
        five_min_ago = (datetime.utcnow() - timedelta(minutes=5)).isoformat()

        response = client.table("analytics_realtime").select("*").gte(
            "last_activity_at", five_min_ago
        ).order("last_activity_at", desc=True).execute()

        return [
            RealtimeVisitor(
                session_id=r["session_id"][:8] + "...",  # Truncate for privacy
                current_page_path=r["current_page_path"],
                country_code=r.get("country_code"),
                device_type=r.get("device_type"),
                last_activity_at=r["last_activity_at"]
            )
            for r in response.data or []
        ]

    except Exception as e:
        logger.error(f"Error getting realtime visitors: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/daily-stats")
async def get_daily_stats(
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    days: int = Query(30, description="Number of days (if no dates provided)"),
    admin_user: UserRole = Depends(get_admin_user)
) -> List[DailyStatsResponse]:
    """
    Get daily aggregated statistics for charts.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        query = client.table("analytics_daily_stats").select("*").order("stat_date", desc=True)

        if start_date:
            query = query.gte("stat_date", start_date)
        else:
            default_start = (date.today() - timedelta(days=days)).isoformat()
            query = query.gte("stat_date", default_start)

        if end_date:
            query = query.lte("stat_date", end_date)

        response = query.execute()

        return [
            DailyStatsResponse(
                stat_date=r["stat_date"],
                total_sessions=r["total_sessions"],
                unique_visitors=r["unique_visitors"],
                total_pageviews=r["total_pageviews"],
                avg_session_duration_seconds=r["avg_session_duration_seconds"],
                avg_pages_per_session=float(r["avg_pages_per_session"] or 0),
                bounce_rate=float(r["bounce_rate"] or 0),
                desktop_sessions=r["desktop_sessions"],
                mobile_sessions=r["mobile_sessions"],
                tablet_sessions=r["tablet_sessions"],
                top_pages=r.get("top_pages"),
                top_referrers=r.get("top_referrers"),
                top_countries=r.get("top_countries"),
                top_browsers=r.get("top_browsers")
            )
            for r in response.data or []
        ]

    except Exception as e:
        logger.error(f"Error getting daily stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/chart-data")
async def get_chart_data(
    metric: str = Query(..., description="Metric: visitors, pageviews, bounce_rate"),
    days: int = Query(30, description="Number of days"),
    admin_user: UserRole = Depends(get_admin_user)
) -> List[dict]:
    """
    Get time-series data for charts.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        start_date = (date.today() - timedelta(days=days)).isoformat()

        response = client.table("analytics_daily_stats").select(
            "stat_date, total_sessions, unique_visitors, total_pageviews, bounce_rate"
        ).gte("stat_date", start_date).order("stat_date", desc=False).execute()

        metric_map = {
            "visitors": "unique_visitors",
            "sessions": "total_sessions",
            "pageviews": "total_pageviews",
            "bounce_rate": "bounce_rate"
        }

        db_field = metric_map.get(metric, "unique_visitors")

        return [
            {
                "date": r["stat_date"],
                "value": float(r.get(db_field) or 0)
            }
            for r in response.data or []
        ]

    except Exception as e:
        logger.error(f"Error getting chart data: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/top-pages")
async def get_top_pages(
    days: int = Query(7, description="Number of days"),
    limit: int = Query(20, description="Maximum results"),
    admin_user: UserRole = Depends(get_admin_user)
) -> List[dict]:
    """
    Get top pages by pageviews.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        start_date = (date.today() - timedelta(days=days)).isoformat()

        response = client.table("analytics_pageviews").select(
            "page_path, page_title"
        ).gte("created_at", start_date).execute()

        page_stats: dict = {}
        for pv in response.data or []:
            path = pv["page_path"]
            if path not in page_stats:
                page_stats[path] = {
                    "path": path,
                    "title": pv.get("page_title") or path,
                    "views": 0
                }
            page_stats[path]["views"] += 1

        sorted_pages = sorted(
            page_stats.values(),
            key=lambda x: x["views"],
            reverse=True
        )[:limit]

        return sorted_pages

    except Exception as e:
        logger.error(f"Error getting top pages: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/top-referrers")
async def get_top_referrers(
    days: int = Query(7, description="Number of days"),
    limit: int = Query(20, description="Maximum results"),
    admin_user: UserRole = Depends(get_admin_user)
) -> List[dict]:
    """
    Get top referrer sources.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        start_date = (date.today() - timedelta(days=days)).isoformat()

        response = client.table("analytics_sessions").select(
            "referrer_domain, referrer_url"
        ).gte("created_at", start_date).not_.is_("referrer_domain", "null").execute()

        referrer_stats: dict = {}
        for s in response.data or []:
            domain = s["referrer_domain"]
            if domain:
                if domain not in referrer_stats:
                    referrer_stats[domain] = {"domain": domain, "count": 0}
                referrer_stats[domain]["count"] += 1

        sorted_referrers = sorted(
            referrer_stats.values(),
            key=lambda x: x["count"],
            reverse=True
        )[:limit]

        return sorted_referrers

    except Exception as e:
        logger.error(f"Error getting top referrers: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/devices")
async def get_device_breakdown(
    days: int = Query(7, description="Number of days"),
    admin_user: UserRole = Depends(get_admin_user)
) -> dict:
    """
    Get device type breakdown (desktop, mobile, tablet).
    """
    client = get_supabase_client(use_service_role=True)

    try:
        start_date = (date.today() - timedelta(days=days)).isoformat()

        response = client.table("analytics_sessions").select(
            "device_type"
        ).gte("created_at", start_date).execute()

        counts = {"desktop": 0, "mobile": 0, "tablet": 0}
        total = 0

        for s in response.data or []:
            device = s.get("device_type", "desktop")
            counts[device] = counts.get(device, 0) + 1
            total += 1

        return {
            "total": total,
            "breakdown": [
                {
                    "device": k,
                    "count": v,
                    "percentage": round((v / total * 100) if total > 0 else 0, 1)
                }
                for k, v in counts.items()
            ]
        }

    except Exception as e:
        logger.error(f"Error getting device breakdown: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/browsers")
async def get_browser_breakdown(
    days: int = Query(7, description="Number of days"),
    admin_user: UserRole = Depends(get_admin_user)
) -> List[dict]:
    """
    Get browser distribution.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        start_date = (date.today() - timedelta(days=days)).isoformat()

        response = client.table("analytics_sessions").select(
            "browser"
        ).gte("created_at", start_date).execute()

        counts: dict = {}
        total = 0

        for s in response.data or []:
            browser = s.get("browser") or "Other"
            counts[browser] = counts.get(browser, 0) + 1
            total += 1

        return sorted(
            [
                {
                    "browser": k,
                    "count": v,
                    "percentage": round((v / total * 100) if total > 0 else 0, 1)
                }
                for k, v in counts.items()
            ],
            key=lambda x: x["count"],
            reverse=True
        )

    except Exception as e:
        logger.error(f"Error getting browser breakdown: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/countries")
async def get_country_breakdown(
    days: int = Query(7, description="Number of days"),
    limit: int = Query(20, description="Maximum results"),
    admin_user: UserRole = Depends(get_admin_user)
) -> List[dict]:
    """
    Get visitor countries.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        start_date = (date.today() - timedelta(days=days)).isoformat()

        response = client.table("analytics_sessions").select(
            "country_code"
        ).gte("created_at", start_date).not_.is_("country_code", "null").execute()

        counts: dict = {}
        total = 0

        for s in response.data or []:
            code = s.get("country_code")
            if code:
                counts[code] = counts.get(code, 0) + 1
                total += 1

        return sorted(
            [
                {
                    "country_code": k,
                    "count": v,
                    "percentage": round((v / total * 100) if total > 0 else 0, 1)
                }
                for k, v in counts.items()
            ],
            key=lambda x: x["count"],
            reverse=True
        )[:limit]

    except Exception as e:
        logger.error(f"Error getting country breakdown: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/goals")
async def get_goal_conversions(
    days: int = Query(30, description="Number of days"),
    admin_user: UserRole = Depends(get_admin_user)
) -> List[GoalConversion]:
    """
    Get goal conversion statistics.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        start_date = (date.today() - timedelta(days=days)).isoformat()
        today_str = date.today().isoformat()

        # Get all active goals
        goals_response = client.table("analytics_goals").select("*").eq(
            "is_active", True
        ).execute()

        results = []

        for goal in goals_response.data or []:
            # Get total conversions
            total_response = client.table("analytics_goal_conversions").select(
                "id", count="exact"
            ).eq("goal_id", goal["id"]).execute()

            # Get today's conversions
            today_response = client.table("analytics_goal_conversions").select(
                "id", count="exact"
            ).eq("goal_id", goal["id"]).gte("converted_at", today_str).execute()

            # Get total sessions in period for rate calculation
            sessions_response = client.table("analytics_sessions").select(
                "id", count="exact"
            ).gte("created_at", start_date).execute()

            total_sessions = sessions_response.count or 1
            total_conversions = total_response.count or 0

            results.append(GoalConversion(
                goal_id=goal["id"],
                goal_name=goal["name"],
                conversions_today=today_response.count or 0,
                conversions_total=total_conversions,
                conversion_rate=round((total_conversions / total_sessions) * 100, 2)
            ))

        return results

    except Exception as e:
        logger.error(f"Error getting goal conversions: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/website/export")
async def export_analytics(
    start_date: str = Query(..., description="Start date (YYYY-MM-DD)"),
    end_date: str = Query(..., description="End date (YYYY-MM-DD)"),
    format: str = Query("csv", description="Export format: csv or json"),
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Export analytics data as CSV or JSON.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        response = client.table("analytics_daily_stats").select("*").gte(
            "stat_date", start_date
        ).lte("stat_date", end_date).order("stat_date", desc=False).execute()

        data = response.data or []

        if format == "json":
            import json
            content = json.dumps(data, indent=2, default=str)
            return StreamingResponse(
                iter([content]),
                media_type="application/json",
                headers={"Content-Disposition": f"attachment; filename=analytics_{start_date}_{end_date}.json"}
            )

        # CSV export
        import csv
        import io

        output = io.StringIO()
        if data:
            writer = csv.DictWriter(output, fieldnames=data[0].keys())
            writer.writeheader()
            for row in data:
                # Convert complex types to strings
                clean_row = {}
                for k, v in row.items():
                    if isinstance(v, (dict, list)):
                        import json
                        clean_row[k] = json.dumps(v)
                    else:
                        clean_row[k] = v
                writer.writerow(clean_row)

        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=analytics_{start_date}_{end_date}.csv"}
        )

    except Exception as e:
        logger.error(f"Error exporting analytics: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/website/aggregate-stats")
async def trigger_stats_aggregation(
    target_date: Optional[str] = Query(None, description="Date to aggregate (default: yesterday)"),
    admin_user: UserRole = Depends(get_admin_user)
) -> dict:
    """
    Manually trigger daily stats aggregation.

    Normally this runs via cron, but can be triggered manually.
    """
    client = get_supabase_client(use_service_role=True)

    try:
        if target_date:
            result = client.rpc("aggregate_analytics_daily_stats", {"p_date": target_date}).execute()
        else:
            result = client.rpc("aggregate_analytics_daily_stats").execute()

        return {"success": True, "message": "Stats aggregation completed"}

    except Exception as e:
        logger.error(f"Error aggregating stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))
