"""
DPO Compliance API - Prompt Archiving & Provider Whitelisting.

Implements EU AI Act Art. 14 (Human Oversight) requirements:
- DPO-05: Opt-in prompt archiving for human review
- DPO-06: Provider whitelisting per tenant

Security: Admin-only access required.
"""

import hashlib
import logging
from datetime import datetime, timezone, timedelta
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, HTTPException, Request, Query
from pydantic import BaseModel, Field

from app.core.security import get_supabase_client
from app.core.rate_limit import limiter

logger = logging.getLogger(__name__)

router = APIRouter()


# ============================================================================
# DPO-05: Prompt Archiving Models
# ============================================================================

class ArchiveSettingsUpdate(BaseModel):
    """Update model for tenant archive settings."""
    archiving_enabled: Optional[bool] = None
    archive_prompts: Optional[bool] = None
    archive_responses: Optional[bool] = None
    archive_high_risk_only: Optional[bool] = None
    archive_pii_detected_only: Optional[bool] = None
    default_retention_days: Optional[int] = Field(None, ge=1, le=365)
    auto_flag_high_risk: Optional[bool] = None
    auto_flag_pii_detected: Optional[bool] = None
    notify_on_high_risk: Optional[bool] = None
    notification_email: Optional[str] = None


class ArchiveSettingsResponse(BaseModel):
    """Response model for archive settings."""
    tenant_id: str
    archiving_enabled: bool
    archive_prompts: bool
    archive_responses: bool
    archive_high_risk_only: bool
    archive_pii_detected_only: bool
    default_retention_days: int
    auto_flag_high_risk: bool
    auto_flag_pii_detected: bool
    notify_on_high_risk: bool
    notification_email: Optional[str]


class PromptArchiveEntry(BaseModel):
    """Model for a single prompt archive entry."""
    id: str
    generation_id: str
    request_timestamp: str
    provider: str
    model: str
    tokens_used: int
    pii_detected: bool
    pii_categories: list
    pii_count: int
    risk_level: str
    review_status: str
    reviewed_by: Optional[str]
    reviewed_at: Optional[str]
    review_notes: Optional[str]
    # Only included if archiving is enabled for content
    prompt_text: Optional[str] = None
    response_text: Optional[str] = None


class PromptArchiveListResponse(BaseModel):
    """Response model for listing archived prompts."""
    items: list[PromptArchiveEntry]
    total: int
    page: int
    page_size: int
    has_more: bool


class ReviewUpdate(BaseModel):
    """Update model for reviewing an archived prompt."""
    review_status: str = Field(..., pattern="^(reviewed|flagged|corrected|archived)$")
    review_notes: Optional[str] = None


class ArchivePromptRequest(BaseModel):
    """Request model for manually archiving a prompt."""
    tenant_id: str
    generation_id: str
    prompt_text: Optional[str] = None
    response_text: Optional[str] = None
    provider: str
    model: str
    tokens_used: int
    pii_detected: bool = False
    pii_categories: list = Field(default_factory=list)
    pii_count: int = 0
    sanitization_rate: float = 0.0
    risk_level: str = "none"


# ============================================================================
# DPO-06: Provider Whitelist Models
# ============================================================================

class ProviderWhitelistEntry(BaseModel):
    """Model for a provider whitelist entry."""
    id: Optional[str] = None
    provider: str
    is_allowed: bool = True
    eu_only_enforced: bool = False
    max_tokens_limit: Optional[int] = None
    rate_limit_override: Optional[int] = None
    requires_approval: bool = False


class ProviderWhitelistResponse(BaseModel):
    """Response model for provider whitelist."""
    tenant_id: str
    providers: list[ProviderWhitelistEntry]
    whitelist_mode: bool  # True if any whitelist entries exist


# ============================================================================
# DPO-05: Archive Settings Endpoints
# ============================================================================

@router.get("/tenants/{tenant_id}/archive-settings", response_model=ArchiveSettingsResponse)
@limiter.limit("30/minute")
async def get_archive_settings(request: Request, tenant_id: str):
    """
    Get archive settings for a tenant.

    DPO-05 Compliance: Returns current opt-in archiving configuration.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        result = client.table("tenant_archive_settings").select("*").eq(
            "tenant_id", tenant_id
        ).execute()

        if not result.data:
            # Return default settings if none exist
            return ArchiveSettingsResponse(
                tenant_id=tenant_id,
                archiving_enabled=False,
                archive_prompts=False,
                archive_responses=False,
                archive_high_risk_only=True,
                archive_pii_detected_only=False,
                default_retention_days=90,
                auto_flag_high_risk=True,
                auto_flag_pii_detected=True,
                notify_on_high_risk=False,
                notification_email=None,
            )

        settings = result.data[0]
        return ArchiveSettingsResponse(
            tenant_id=tenant_id,
            archiving_enabled=settings.get("archiving_enabled", False),
            archive_prompts=settings.get("archive_prompts", False),
            archive_responses=settings.get("archive_responses", False),
            archive_high_risk_only=settings.get("archive_high_risk_only", True),
            archive_pii_detected_only=settings.get("archive_pii_detected_only", False),
            default_retention_days=settings.get("default_retention_days", 90),
            auto_flag_high_risk=settings.get("auto_flag_high_risk", True),
            auto_flag_pii_detected=settings.get("auto_flag_pii_detected", True),
            notify_on_high_risk=settings.get("notify_on_high_risk", False),
            notification_email=settings.get("notification_email"),
        )

    except Exception as e:
        logger.error(f"Failed to get archive settings for tenant {tenant_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve archive settings")


@router.put("/tenants/{tenant_id}/archive-settings", response_model=ArchiveSettingsResponse)
@limiter.limit("10/minute")
async def update_archive_settings(
    request: Request,
    tenant_id: str,
    body: ArchiveSettingsUpdate
):
    """
    Update archive settings for a tenant.

    DPO-05 Compliance: Allows opt-in configuration for prompt archiving.
    Requires explicit consent for storing prompt/response content.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Build update dict with only provided fields
        update_data = {k: v for k, v in body.model_dump().items() if v is not None}
        update_data["updated_at"] = datetime.now(timezone.utc).isoformat()

        # Check if settings exist
        existing = client.table("tenant_archive_settings").select("id").eq(
            "tenant_id", tenant_id
        ).execute()

        if existing.data:
            # Update existing
            result = client.table("tenant_archive_settings").update(
                update_data
            ).eq("tenant_id", tenant_id).execute()
        else:
            # Create new
            update_data["tenant_id"] = tenant_id
            result = client.table("tenant_archive_settings").insert(
                update_data
            ).execute()

        logger.info(
            f"DPO-05: Archive settings updated for tenant {tenant_id}: "
            f"archiving_enabled={body.archiving_enabled}"
        )

        # Return updated settings
        return await get_archive_settings(request, tenant_id)

    except Exception as e:
        logger.error(f"Failed to update archive settings for tenant {tenant_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to update archive settings")


# ============================================================================
# DPO-05: Prompt Archive Endpoints
# ============================================================================

@router.get("/tenants/{tenant_id}/prompt-archive", response_model=PromptArchiveListResponse)
@limiter.limit("30/minute")
async def list_prompt_archive(
    request: Request,
    tenant_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None, pattern="^(pending|reviewed|flagged|corrected|archived)$"),
    risk_level: Optional[str] = Query(None, pattern="^(none|low|medium|high)$"),
    pii_only: bool = Query(False),
):
    """
    List archived prompts for human oversight review.

    DPO-05 Compliance: Enables human review of AI decisions as required
    by EU AI Act Art. 14 for High-Risk AI Systems.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Build query
        query = client.table("prompt_archive").select(
            "*", count="exact"
        ).eq("tenant_id", tenant_id)

        if status:
            query = query.eq("review_status", status)
        if risk_level:
            query = query.eq("risk_level", risk_level)
        if pii_only:
            query = query.eq("pii_detected", True)

        # Pagination
        offset = (page - 1) * page_size
        query = query.order("request_timestamp", desc=True).range(
            offset, offset + page_size - 1
        )

        result = query.execute()

        items = []
        for entry in result.data:
            items.append(PromptArchiveEntry(
                id=str(entry["id"]),
                generation_id=entry["generation_id"],
                request_timestamp=entry["request_timestamp"],
                provider=entry["provider"],
                model=entry["model"],
                tokens_used=entry["tokens_used"],
                pii_detected=entry["pii_detected"],
                pii_categories=entry.get("pii_categories", []),
                pii_count=entry.get("pii_count", 0),
                risk_level=entry["risk_level"],
                review_status=entry["review_status"],
                reviewed_by=str(entry["reviewed_by"]) if entry.get("reviewed_by") else None,
                reviewed_at=entry.get("reviewed_at"),
                review_notes=entry.get("review_notes"),
                prompt_text=entry.get("prompt_text"),
                response_text=entry.get("response_text"),
            ))

        total = result.count or 0
        return PromptArchiveListResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            has_more=(offset + page_size) < total,
        )

    except Exception as e:
        logger.error(f"Failed to list prompt archive for tenant {tenant_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve prompt archive")


@router.get("/tenants/{tenant_id}/prompt-archive/{archive_id}")
@limiter.limit("30/minute")
async def get_prompt_archive_entry(
    request: Request,
    tenant_id: str,
    archive_id: str
):
    """Get a single archived prompt entry."""
    try:
        client = get_supabase_client(use_service_role=True)

        result = client.table("prompt_archive").select("*").eq(
            "id", archive_id
        ).eq("tenant_id", tenant_id).execute()

        if not result.data:
            raise HTTPException(status_code=404, detail="Archive entry not found")

        entry = result.data[0]
        return PromptArchiveEntry(
            id=str(entry["id"]),
            generation_id=entry["generation_id"],
            request_timestamp=entry["request_timestamp"],
            provider=entry["provider"],
            model=entry["model"],
            tokens_used=entry["tokens_used"],
            pii_detected=entry["pii_detected"],
            pii_categories=entry.get("pii_categories", []),
            pii_count=entry.get("pii_count", 0),
            risk_level=entry["risk_level"],
            review_status=entry["review_status"],
            reviewed_by=str(entry["reviewed_by"]) if entry.get("reviewed_by") else None,
            reviewed_at=entry.get("reviewed_at"),
            review_notes=entry.get("review_notes"),
            prompt_text=entry.get("prompt_text"),
            response_text=entry.get("response_text"),
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get archive entry {archive_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve archive entry")


@router.put("/tenants/{tenant_id}/prompt-archive/{archive_id}/review")
@limiter.limit("30/minute")
async def review_prompt_archive(
    request: Request,
    tenant_id: str,
    archive_id: str,
    body: ReviewUpdate,
    reviewer_id: Optional[str] = Query(None),
):
    """
    Update review status for an archived prompt.

    DPO-05 Compliance: Enables human oversight actions (review, flag, correct)
    as required by EU AI Act Art. 14.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        update_data = {
            "review_status": body.review_status,
            "reviewed_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }

        if body.review_notes:
            update_data["review_notes"] = body.review_notes
        if reviewer_id:
            update_data["reviewed_by"] = reviewer_id

        result = client.table("prompt_archive").update(
            update_data
        ).eq("id", archive_id).eq("tenant_id", tenant_id).execute()

        if not result.data:
            raise HTTPException(status_code=404, detail="Archive entry not found")

        logger.info(
            f"DPO-05: Prompt {archive_id} reviewed with status '{body.review_status}' "
            f"by {reviewer_id or 'unknown'}"
        )

        return {"success": True, "review_status": body.review_status}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to review archive entry {archive_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to update review status")


@router.post("/prompt-archive")
@limiter.limit("100/minute")
async def archive_prompt(request: Request, body: ArchivePromptRequest):
    """
    Archive a prompt/response for human oversight.

    DPO-05 Compliance: Internal endpoint called by generate API
    when archiving is enabled for the tenant.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Check if archiving is enabled for this tenant
        settings_result = client.table("tenant_archive_settings").select(
            "archiving_enabled", "archive_prompts", "archive_responses",
            "archive_high_risk_only", "archive_pii_detected_only",
            "default_retention_days", "auto_flag_high_risk", "auto_flag_pii_detected"
        ).eq("tenant_id", body.tenant_id).execute()

        if not settings_result.data:
            # Archiving not configured
            return {"archived": False, "reason": "archiving_not_configured"}

        settings = settings_result.data[0]
        if not settings.get("archiving_enabled", False):
            return {"archived": False, "reason": "archiving_disabled"}

        # Check if this request should be archived based on settings
        should_archive = True

        if settings.get("archive_high_risk_only") and body.risk_level not in ["medium", "high"]:
            should_archive = False

        if settings.get("archive_pii_detected_only") and not body.pii_detected:
            should_archive = False

        if not should_archive:
            return {"archived": False, "reason": "does_not_match_archive_criteria"}

        # Calculate expiration
        retention_days = settings.get("default_retention_days", 90)
        expires_at = datetime.now(timezone.utc) + timedelta(days=retention_days)

        # Determine initial review status
        review_status = "pending"
        if settings.get("auto_flag_high_risk") and body.risk_level in ["medium", "high"]:
            review_status = "flagged"
        elif settings.get("auto_flag_pii_detected") and body.pii_detected:
            review_status = "flagged"

        # Build archive entry
        archive_entry = {
            "tenant_id": body.tenant_id,
            "generation_id": body.generation_id,
            "prompt_hash": hashlib.sha256(
                (body.prompt_text or "").encode()
            ).hexdigest(),
            "provider": body.provider,
            "model": body.model,
            "tokens_used": body.tokens_used,
            "pii_detected": body.pii_detected,
            "pii_categories": body.pii_categories,
            "pii_count": body.pii_count,
            "sanitization_rate": body.sanitization_rate,
            "risk_level": body.risk_level,
            "review_status": review_status,
            "retention_days": retention_days,
            "expires_at": expires_at.isoformat(),
        }

        # Only store content if settings allow
        if settings.get("archive_prompts") and body.prompt_text:
            archive_entry["prompt_text"] = body.prompt_text
        if settings.get("archive_responses") and body.response_text:
            archive_entry["response_text"] = body.response_text

        result = client.table("prompt_archive").insert(archive_entry).execute()

        logger.info(
            f"DPO-05: Prompt archived for tenant {body.tenant_id}, "
            f"generation_id={body.generation_id}, status={review_status}"
        )

        return {
            "archived": True,
            "archive_id": str(result.data[0]["id"]),
            "review_status": review_status,
        }

    except Exception as e:
        logger.error(f"Failed to archive prompt: {e}")
        # Don't fail the main request if archiving fails
        return {"archived": False, "reason": "archive_error", "error": str(e)}


@router.get("/tenants/{tenant_id}/prompt-archive/stats")
@limiter.limit("30/minute")
async def get_archive_stats(request: Request, tenant_id: str):
    """
    Get statistics for archived prompts.

    DPO-05 Compliance: Provides oversight metrics for compliance reporting.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Get counts by status
        result = client.table("prompt_archive").select(
            "review_status", count="exact"
        ).eq("tenant_id", tenant_id).execute()

        total = result.count or 0

        # Get status breakdown
        status_counts = {}
        for status in ["pending", "reviewed", "flagged", "corrected", "archived"]:
            count_result = client.table("prompt_archive").select(
                "*", count="exact"
            ).eq("tenant_id", tenant_id).eq("review_status", status).execute()
            status_counts[status] = count_result.count or 0

        # Get risk level breakdown
        risk_counts = {}
        for risk in ["none", "low", "medium", "high"]:
            count_result = client.table("prompt_archive").select(
                "*", count="exact"
            ).eq("tenant_id", tenant_id).eq("risk_level", risk).execute()
            risk_counts[risk] = count_result.count or 0

        # Get PII detection count
        pii_result = client.table("prompt_archive").select(
            "*", count="exact"
        ).eq("tenant_id", tenant_id).eq("pii_detected", True).execute()

        return {
            "total": total,
            "by_status": status_counts,
            "by_risk_level": risk_counts,
            "pii_detected_count": pii_result.count or 0,
            "pending_review_count": status_counts.get("pending", 0),
            "flagged_count": status_counts.get("flagged", 0),
        }

    except Exception as e:
        logger.error(f"Failed to get archive stats for tenant {tenant_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve archive statistics")


# ============================================================================
# DPO-06: Provider Whitelist Endpoints
# ============================================================================

@router.get("/tenants/{tenant_id}/provider-whitelist", response_model=ProviderWhitelistResponse)
@limiter.limit("30/minute")
async def get_provider_whitelist(request: Request, tenant_id: str):
    """
    Get provider whitelist for a tenant.

    DPO-06 Compliance: Returns current provider access configuration.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        result = client.table("tenant_provider_whitelist").select("*").eq(
            "tenant_id", tenant_id
        ).execute()

        providers = []
        for entry in result.data:
            providers.append(ProviderWhitelistEntry(
                id=str(entry["id"]),
                provider=entry["provider"],
                is_allowed=entry["is_allowed"],
                eu_only_enforced=entry.get("eu_only_enforced", False),
                max_tokens_limit=entry.get("max_tokens_limit"),
                rate_limit_override=entry.get("rate_limit_override"),
                requires_approval=entry.get("requires_approval", False),
            ))

        return ProviderWhitelistResponse(
            tenant_id=tenant_id,
            providers=providers,
            whitelist_mode=len(providers) > 0,
        )

    except Exception as e:
        logger.error(f"Failed to get provider whitelist for tenant {tenant_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve provider whitelist")


@router.put("/tenants/{tenant_id}/provider-whitelist")
@limiter.limit("10/minute")
async def update_provider_whitelist(
    request: Request,
    tenant_id: str,
    body: list[ProviderWhitelistEntry],
):
    """
    Update provider whitelist for a tenant.

    DPO-06 Compliance: Allows configuration of allowed AI providers
    per tenant for data governance compliance.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Delete existing entries
        client.table("tenant_provider_whitelist").delete().eq(
            "tenant_id", tenant_id
        ).execute()

        # Insert new entries
        for entry in body:
            insert_data = {
                "tenant_id": tenant_id,
                "provider": entry.provider,
                "is_allowed": entry.is_allowed,
                "eu_only_enforced": entry.eu_only_enforced,
                "max_tokens_limit": entry.max_tokens_limit,
                "rate_limit_override": entry.rate_limit_override,
                "requires_approval": entry.requires_approval,
            }
            client.table("tenant_provider_whitelist").insert(insert_data).execute()

        logger.info(
            f"DPO-06: Provider whitelist updated for tenant {tenant_id}: "
            f"{len(body)} providers configured"
        )

        return await get_provider_whitelist(request, tenant_id)

    except Exception as e:
        logger.error(f"Failed to update provider whitelist for tenant {tenant_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to update provider whitelist")


@router.post("/tenants/{tenant_id}/provider-whitelist/check")
@limiter.limit("100/minute")
async def check_provider_access(
    request: Request,
    tenant_id: str,
    provider: str = Query(...),
):
    """
    Check if a provider is allowed for a tenant.

    DPO-06 Compliance: Runtime validation of provider access
    called by the generate endpoint.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Check if tenant has any whitelist entries
        result = client.table("tenant_provider_whitelist").select("*").eq(
            "tenant_id", tenant_id
        ).execute()

        # If no whitelist exists, all providers are allowed (default behavior)
        if not result.data:
            return {
                "allowed": True,
                "whitelist_mode": False,
                "reason": "no_whitelist_configured",
            }

        # Check specific provider
        provider_entry = None
        for entry in result.data:
            if entry["provider"] == provider:
                provider_entry = entry
                break

        if not provider_entry:
            return {
                "allowed": False,
                "whitelist_mode": True,
                "reason": "provider_not_in_whitelist",
            }

        if not provider_entry["is_allowed"]:
            return {
                "allowed": False,
                "whitelist_mode": True,
                "reason": "provider_explicitly_blocked",
            }

        return {
            "allowed": True,
            "whitelist_mode": True,
            "eu_only_enforced": provider_entry.get("eu_only_enforced", False),
            "max_tokens_limit": provider_entry.get("max_tokens_limit"),
            "rate_limit_override": provider_entry.get("rate_limit_override"),
        }

    except Exception as e:
        logger.error(f"Failed to check provider access for tenant {tenant_id}: {e}")
        # Fail-open for availability, but log the error
        return {
            "allowed": True,
            "whitelist_mode": False,
            "reason": "check_failed_fail_open",
            "error": str(e),
        }
