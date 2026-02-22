"""
AI text generation endpoint.

Provides /v1/generate endpoint for generating AI responses with:
- Automatic PII sanitization (DataPrivacyShield)
- AI generation via multiple providers (Anthropic, Scaleway, Vertex AI)
- Token usage tracking
- Credit calculation
- DSGVO-compliant EU providers (Vertex AI, Scaleway)
- Tenant-specific model access control
- EU AI Act Art. 50 compliant metadata and headers
- DPO-05: Opt-in prompt archiving for human oversight
- DPO-06: Provider whitelisting per tenant
"""

import hashlib
import logging
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app.core.security import LicenseInfo, get_current_license, get_supabase_client
from app.core.rate_limit import limiter
from app.core.gdpr import GDPRComplianceChecker
from app.services.ai_gateway import ProviderAPIError, ProviderConfigError
from app.services.anthropic_provider import AnthropicProvider
from app.services.billing import BillingService
from app.services.privacy import DataPrivacyShield, PIISanitizationError
from app.services.scaleway_provider import ScalewayProvider, get_chat_models
from app.services.usage import UsageService
from app.api.admin.llm_config import (
    validate_tenant_model_access,
    get_tenant_model_config,
)

logger = logging.getLogger(__name__)

router = APIRouter()


# Available providers and their default models
AVAILABLE_PROVIDERS = {
    "anthropic": "claude-3-5-sonnet-20241022",
    "scaleway": "llama-3.1-8b-instruct",
    "vertex_claude": "claude-3-5-sonnet-v2@20241022",
    "vertex_gemini": "gemini-1.5-flash-002",
}

# EU-compliant providers (DSGVO)
EU_PROVIDERS = ["scaleway", "vertex_claude", "vertex_gemini"]


def get_provider_instance(provider_name: str, model: Optional[str] = None):
    """
    Factory function to create provider instances.

    Args:
        provider_name: Name of the provider
        model: Optional model override

    Returns:
        AI provider instance

    Raises:
        HTTPException: If provider is invalid or not configured
    """
    if provider_name == "anthropic":
        return AnthropicProvider(model=model) if model else AnthropicProvider()

    elif provider_name == "scaleway":
        return ScalewayProvider(model=model) if model else ScalewayProvider()

    elif provider_name == "vertex_claude":
        try:
            from app.services.vertex_claude_provider import VertexClaudeProvider
            return VertexClaudeProvider(model=model) if model else VertexClaudeProvider()
        except ProviderConfigError as e:
            raise HTTPException(
                status_code=503,
                detail=f"Vertex AI Claude not configured: {str(e)}"
            )

    elif provider_name == "vertex_gemini":
        try:
            from app.services.vertex_gemini_provider import VertexGeminiProvider
            return VertexGeminiProvider(model=model) if model else VertexGeminiProvider()
        except ProviderConfigError as e:
            raise HTTPException(
                status_code=503,
                detail=f"Vertex AI Gemini not configured: {str(e)}"
            )

    else:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid provider '{provider_name}'. Available: {list(AVAILABLE_PROVIDERS.keys())}"
        )


class GenerateRequest(BaseModel):
    """Request model for /v1/generate endpoint."""

    prompt: str = Field(
        ...,
        min_length=1,
        max_length=10000,
        description="User prompt for AI generation",
    )

    provider: str = Field(
        default="anthropic",
        description="AI provider: 'anthropic', 'scaleway', 'vertex_claude', 'vertex_gemini'",
    )

    model: Optional[str] = Field(
        default=None,
        description="Specific model to use (optional, uses provider default if not specified)",
    )

    eu_only: bool = Field(
        default=False,
        description="If true, only allow EU-compliant providers (DSGVO)",
    )

    class Config:
        json_schema_extra = {
            "example": {
                "prompt": "Write a professional email to my colleague",
                "provider": "anthropic",
                "model": None,
                "eu_only": False,
            }
        }


class GenerateResponse(BaseModel):
    """
    Response model for /v1/generate endpoint.

    Includes EU AI Act Art. 50 compliance fields for transparency.
    """

    content: str = Field(..., description="Generated AI response")
    tokens_used: int = Field(..., description="Number of tokens consumed")
    credits_deducted: int = Field(
        ..., description="Credits deducted from tenant account"
    )
    pii_detected: bool = Field(
        ..., description="Whether PII was detected and sanitized in prompt"
    )
    provider_used: str = Field(
        ..., description="Actual provider used (may differ if fallback was applied)"
    )
    eu_compliant: bool = Field(
        ..., description="Whether the provider used is EU-compliant (GDPR)"
    )
    fallback_applied: bool = Field(
        default=False, description="Whether automatic fallback to EU provider was applied"
    )

    # EU AI Act Art. 50 Compliance Fields
    ai_generated: bool = Field(
        default=True,
        description="Indicates content is AI-generated (EU AI Act Art. 50 compliance)"
    )
    generation_id: str = Field(
        ...,
        description="Unique identifier for this generation (for provenance tracking)"
    )
    generation_timestamp: str = Field(
        ...,
        description="ISO 8601 timestamp when content was generated"
    )
    content_hash: str = Field(
        ...,
        description="SHA-256 hash of generated content for authenticity verification"
    )
    model_version: str = Field(
        ...,
        description="Specific model version used for generation"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "content": "Dear Colleague,\\n\\nI hope this message...",
                "tokens_used": 127,
                "credits_deducted": 127,
                "pii_detected": False,
                "provider_used": "vertex_claude",
                "eu_compliant": True,
                "fallback_applied": False,
                "ai_generated": True,
                "generation_id": "gen_a1b2c3d4-e5f6-7890-abcd-ef1234567890",
                "generation_timestamp": "2025-12-08T14:30:00Z",
                "content_hash": "sha256:a1b2c3d4e5f6...",
                "model_version": "claude-3-5-sonnet-v2@20241022",
            }
        }


def generate_content_hash(content: str) -> str:
    """Generate SHA-256 hash of content for provenance tracking."""
    return f"sha256:{hashlib.sha256(content.encode('utf-8')).hexdigest()}"


def generate_generation_id() -> str:
    """Generate unique ID for this generation request."""
    return f"gen_{uuid.uuid4()}"


# ============================================================================
# DPO-06: Provider Whitelist Check
# ============================================================================

async def check_provider_whitelist(tenant_id: str, provider: str) -> tuple[bool, str | None, dict | None]:
    """
    DPO-06: Check if a provider is whitelisted for a tenant.

    Returns:
        Tuple of (is_allowed, error_message, config_overrides)
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Check if tenant has any whitelist entries
        result = client.table("tenant_provider_whitelist").select("*").eq(
            "tenant_id", tenant_id
        ).execute()

        # If no whitelist exists, all providers are allowed (default behavior)
        if not result.data:
            return True, None, None

        # Check specific provider
        provider_entry = None
        for entry in result.data:
            if entry["provider"] == provider:
                provider_entry = entry
                break

        if not provider_entry:
            return False, f"Provider '{provider}' is not in tenant whitelist", None

        if not provider_entry["is_allowed"]:
            return False, f"Provider '{provider}' is explicitly blocked for this tenant", None

        # Return config overrides if any
        config_overrides = {}
        if provider_entry.get("eu_only_enforced"):
            config_overrides["eu_only_enforced"] = True
        if provider_entry.get("max_tokens_limit"):
            config_overrides["max_tokens_limit"] = provider_entry["max_tokens_limit"]
        if provider_entry.get("rate_limit_override"):
            config_overrides["rate_limit_override"] = provider_entry["rate_limit_override"]

        return True, None, config_overrides if config_overrides else None

    except Exception as e:
        logger.warning(f"DPO-06: Provider whitelist check failed for tenant {tenant_id}: {e}")
        # Fail-open for availability, but log the warning
        return True, None, None


# ============================================================================
# DPO-05: Prompt Archiving
# ============================================================================

async def archive_prompt_if_enabled(
    tenant_id: str,
    generation_id: str,
    prompt_text: str,
    response_text: str,
    provider: str,
    model: str,
    tokens_used: int,
    pii_detected: bool,
    pii_categories: list,
    pii_count: int,
    sanitization_rate: float,
    risk_level: str,
) -> dict | None:
    """
    DPO-05: Archive prompt/response if opt-in is enabled for the tenant.

    Returns:
        Archive result dict or None if archiving is disabled
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Check if archiving is enabled for this tenant
        settings_result = client.table("tenant_archive_settings").select(
            "archiving_enabled", "archive_prompts", "archive_responses",
            "archive_high_risk_only", "archive_pii_detected_only",
            "default_retention_days", "auto_flag_high_risk", "auto_flag_pii_detected"
        ).eq("tenant_id", tenant_id).execute()

        if not settings_result.data:
            return None  # Archiving not configured

        settings = settings_result.data[0]
        if not settings.get("archiving_enabled", False):
            return None  # Archiving disabled

        # Check if this request should be archived based on settings
        should_archive = True

        if settings.get("archive_high_risk_only") and risk_level not in ["medium", "high"]:
            should_archive = False

        if settings.get("archive_pii_detected_only") and not pii_detected:
            should_archive = False

        if not should_archive:
            return None

        # Calculate expiration
        from datetime import timedelta
        retention_days = settings.get("default_retention_days", 90)
        expires_at = datetime.now(timezone.utc) + timedelta(days=retention_days)

        # Determine initial review status
        review_status = "pending"
        if settings.get("auto_flag_high_risk") and risk_level in ["medium", "high"]:
            review_status = "flagged"
        elif settings.get("auto_flag_pii_detected") and pii_detected:
            review_status = "flagged"

        # Build archive entry
        archive_entry = {
            "tenant_id": tenant_id,
            "generation_id": generation_id,
            "prompt_hash": hashlib.sha256(prompt_text.encode()).hexdigest(),
            "provider": provider,
            "model": model,
            "tokens_used": tokens_used,
            "pii_detected": pii_detected,
            "pii_categories": pii_categories,
            "pii_count": pii_count,
            "sanitization_rate": sanitization_rate,
            "risk_level": risk_level,
            "review_status": review_status,
            "retention_days": retention_days,
            "expires_at": expires_at.isoformat(),
        }

        # Only store content if settings allow
        if settings.get("archive_prompts"):
            archive_entry["prompt_text"] = prompt_text
        if settings.get("archive_responses"):
            archive_entry["response_text"] = response_text

        result = client.table("prompt_archive").insert(archive_entry).execute()

        logger.info(
            f"DPO-05: Prompt archived for tenant {tenant_id}, "
            f"generation_id={generation_id}, status={review_status}"
        )

        return {
            "archived": True,
            "archive_id": str(result.data[0]["id"]),
            "review_status": review_status,
        }

    except Exception as e:
        logger.warning(f"DPO-05: Prompt archiving failed for tenant {tenant_id}: {e}")
        # Don't fail the main request if archiving fails
        return None


def calculate_risk_level(pii_detected: bool, pii_count: int, pii_categories: list) -> str:
    """
    Calculate risk level based on PII detection results.

    DPO-05 Compliance: Risk assessment for human oversight prioritization.
    """
    high_risk_categories = {
        "german_id", "passport", "sozialversicherung",
        "steuer_id", "credit_card", "iban"
    }

    if not pii_detected or pii_count == 0:
        return "none"

    # Check for high-risk PII
    has_high_risk = any(cat in high_risk_categories for cat in pii_categories)

    if has_high_risk or pii_count > 5:
        return "high"
    elif pii_count > 2:
        return "medium"
    else:
        return "low"


@router.post("/generate", response_model=GenerateResponse)
@limiter.limit("100/minute")
async def generate_content(
    request: Request,
    request_body: GenerateRequest,
    license: LicenseInfo = Depends(get_current_license),
):
    """
    Generate AI response from user prompt.

    This endpoint:
    1. Validates license key from X-License-Key header
    2. Sanitizes the prompt for PII (emails, phones, IBANs)
    3. Generates AI response using Anthropic Claude
    4. Deducts credits atomically from license
    5. Returns formatted response

    Args:
        request: GenerateRequest with prompt
        license: Validated license info (from X-License-Key header)

    Returns:
        GenerateResponse with content, tokens, credits, and pii flag

    Raises:
        HTTPException 401: Missing X-License-Key header
        HTTPException 403: Invalid/inactive/expired license
        HTTPException 402: No credits remaining
        HTTPException 422: Validation error (automatic)
        HTTPException 500: AI generation failed
    """
    try:
        # Step 1: Sanitize prompt for PII
        sanitized_prompt, pii_found = DataPrivacyShield.sanitize(request_body.prompt)

        if pii_found:
            logger.warning(
                "PII detected in prompt for tenant_id=%s",
                license.tenant_id,
            )

        # Step 2: Validate provider selection and apply GDPR compliance
        requested_provider = request_body.provider
        fallback_applied = False

        # DPO-06: Check provider whitelist for tenant
        whitelist_allowed, whitelist_error, whitelist_config = await check_provider_whitelist(
            str(license.tenant_id), requested_provider
        )
        if not whitelist_allowed:
            logger.warning(
                f"DPO-06: Provider '{requested_provider}' blocked by whitelist "
                f"for tenant {license.tenant_id}"
            )
            raise HTTPException(
                status_code=403,
                detail=f"Provider access denied: {whitelist_error}"
            )

        # Apply whitelist config overrides (e.g., forced EU-only)
        eu_only_request = request_body.eu_only
        if whitelist_config and whitelist_config.get("eu_only_enforced"):
            eu_only_request = True
            logger.info(f"DPO-06: EU-only enforced by whitelist for tenant {license.tenant_id}")

        # GDPR-003: Validate request and apply automatic fallback if needed
        is_valid, error_message = GDPRComplianceChecker.validate_request(
            requested_provider, eu_only_request
        )

        if not is_valid:
            # Get fallback provider if EU-only is requested
            fallback_provider = GDPRComplianceChecker.get_fallback_provider(
                requested_provider, eu_only_request
            )

            if fallback_provider:
                logger.warning(
                    f"GDPR compliance: Automatically falling back from "
                    f"'{requested_provider}' to '{fallback_provider}' (EU-only requested)"
                )
                provider_name = fallback_provider
                fallback_applied = True
            else:
                # No fallback available, raise error
                raise HTTPException(status_code=400, detail=error_message)
        else:
            provider_name = requested_provider

        # Get provider instance using factory
        provider = get_provider_instance(provider_name, request_body.model)
        model_used = request_body.model or AVAILABLE_PROVIDERS.get(provider_name, "unknown")

        # Step 2.1: Validate tenant model access (Multi-Tenant Isolation)
        is_allowed, access_error = await validate_tenant_model_access(
            str(license.tenant_id), model_used
        )
        if not is_allowed:
            logger.warning(
                f"Tenant {license.tenant_id} denied access to model {model_used}: {access_error}"
            )
            raise HTTPException(
                status_code=403,
                detail=f"Model access denied: {access_error}"
            )

        # Get tenant-specific model config (for rate limits, max_tokens override)
        tenant_model_config = await get_tenant_model_config(
            str(license.tenant_id), model_used
        )
        if tenant_model_config:
            logger.debug(
                f"Tenant {license.tenant_id} using custom config for {model_used}: "
                f"max_tokens={tenant_model_config.get('max_tokens_limit')}"
            )

        # Check if provider is EU-compliant
        is_eu_compliant = GDPRComplianceChecker.is_provider_gdpr_compliant(provider_name)

        # Log GDPR compliance information for audit trail
        GDPRComplianceChecker.log_compliance_info(
            provider=provider_name,
            eu_only=request_body.eu_only,
            fallback_used=fallback_applied
        )

        logger.info(
            f"Using provider: {provider_name}, model: {model_used}, "
            f"EU-only: {request_body.eu_only}, EU-compliant: {is_eu_compliant}, "
            f"Fallback applied: {fallback_applied}"
        )

        try:
            content, tokens = await provider.generate(sanitized_prompt)
        except ProviderAPIError as e:
            logger.error(f"AI provider error: {e}")
            raise HTTPException(
                status_code=500,
                detail="AI generation failed. Please try again later.",
            ) from e

        # Step 3: Calculate credits (1:1 with tokens for MVP)
        credits_to_deduct = tokens

        # Step 4: Deduct credits atomically
        try:
            await BillingService.deduct_credits(
                license.license_key,
                credits_to_deduct
            )
            logger.info(
                f"Billing successful: {credits_to_deduct} credits deducted "
                f"for tenant {license.tenant_id}"
            )
        except HTTPException as billing_error:
            # Re-raise billing errors (402, 403, 500)
            logger.error(
                f"Billing failed for tenant {license.tenant_id}: "
                f"{billing_error.detail}"
            )
            raise

        # Step 4.1: Log usage
        # We launch this as a fire-and-forget task (but awaited to keep logic simple for now)
        try:
            await UsageService.log_usage(
                license_id=license.license_uuid,
                app_id=license.app_id,
                tenant_id=license.tenant_id,
                tokens_used=tokens,
                credits_deducted=credits_to_deduct,
                provider=provider_name,
                model=model_used,
                prompt_length=len(sanitized_prompt),
                pii_detected=pii_found,
                response_status="success"
            )
        except Exception as log_error:
            logger.error(f"Failed to log usage: {log_error}")
            # Do not fail request

        # Step 5: Generate EU AI Act Art. 50 compliance metadata
        generation_id = generate_generation_id()
        generation_timestamp = datetime.now(timezone.utc).isoformat()
        content_hash = generate_content_hash(content)

        # Step 5.1: DPO-05 - Archive prompt if opt-in enabled for tenant
        # Get detailed PII metrics for archiving
        try:
            pii_metrics = DataPrivacyShield.sanitize_with_metrics(request_body.prompt)
            pii_categories = list(pii_metrics.pii_categories.keys())
            pii_count = pii_metrics.total_pii_instances
            sanitization_rate = pii_metrics.sanitization_rate
        except Exception:
            pii_categories = []
            pii_count = 1 if pii_found else 0
            sanitization_rate = 0.0

        risk_level = calculate_risk_level(pii_found, pii_count, pii_categories)

        try:
            await archive_prompt_if_enabled(
                tenant_id=str(license.tenant_id),
                generation_id=generation_id,
                prompt_text=sanitized_prompt,  # Archive sanitized version only
                response_text=content,
                provider=provider_name,
                model=model_used,
                tokens_used=tokens,
                pii_detected=pii_found,
                pii_categories=pii_categories,
                pii_count=pii_count,
                sanitization_rate=sanitization_rate,
                risk_level=risk_level,
            )
        except Exception as archive_error:
            logger.warning(f"DPO-05: Archiving failed (non-blocking): {archive_error}")

        # Step 6: Return successful response with AI Act compliance
        logger.info(
            f"Generated response: {tokens} tokens, "
            f"{credits_to_deduct} credits deducted, PII detected: {pii_found}, "
            f"Provider: {provider_name}, EU-compliant: {is_eu_compliant}, "
            f"Generation ID: {generation_id} "
            f"(tenant: {license.tenant_id})"
        )

        response_data = GenerateResponse(
            content=content,
            tokens_used=tokens,
            credits_deducted=credits_to_deduct,
            pii_detected=pii_found,
            provider_used=provider_name,
            eu_compliant=is_eu_compliant,
            fallback_applied=fallback_applied,
            # EU AI Act Art. 50 Compliance
            ai_generated=True,
            generation_id=generation_id,
            generation_timestamp=generation_timestamp,
            content_hash=content_hash,
            model_version=model_used,
        )

        # Return with EU AI Act compliance HTTP headers
        return JSONResponse(
            content=response_data.model_dump(),
            headers={
                # EU AI Act Art. 50 Transparency Headers
                "X-AI-Generated": "true",
                "X-AI-Model-ID": model_used,
                "X-AI-Provider": provider_name,
                "X-AI-Generation-ID": generation_id,
                "X-AI-Generation-Time": generation_timestamp,
                "X-AI-Content-Hash": content_hash,
                "X-EU-AI-Act-Compliant": "true",
            }
        )

    except PIISanitizationError as e:
        # DPO-01: Fail-closed behavior - block request if PII sanitization fails
        logger.error(
            f"PII sanitization failed for tenant {license.tenant_id}: {e.message}"
        )
        raise HTTPException(
            status_code=422,
            detail="Request blocked: PII sanitization failed. Please contact support.",
        ) from e
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # Catch any unexpected errors
        logger.error(f"Unexpected error in generate endpoint: {e}")
        raise HTTPException(
            status_code=500,
            detail="Internal server error. Please try again later.",
        ) from e


class ProviderInfo(BaseModel):
    """Provider information model."""
    name: str
    default_model: str
    eu_compliant: bool
    models: list[str]
    status: str = "available"


class ProvidersResponse(BaseModel):
    """Response model for /v1/providers endpoint."""
    providers: list[ProviderInfo]


@router.get("/providers", response_model=ProvidersResponse)
async def list_providers():
    """
    List available AI providers and their models.

    Returns information about all configured providers including:
    - Provider name
    - Default model
    - EU compliance status (DSGVO)
    - Available models
    - Provider status (available/unavailable)
    """
    providers_list = []

    # Anthropic (Direct)
    providers_list.append(ProviderInfo(
        name="anthropic",
        default_model=AVAILABLE_PROVIDERS["anthropic"],
        eu_compliant=False,
        models=["claude-3-5-sonnet-20241022", "claude-3-opus-20240229", "claude-3-haiku-20240307"],
        status="available"
    ))

    # Scaleway (EU)
    providers_list.append(ProviderInfo(
        name="scaleway",
        default_model=AVAILABLE_PROVIDERS["scaleway"],
        eu_compliant=True,
        models=get_chat_models(),
        status="available"
    ))

    # Vertex AI Claude (EU)
    try:
        from app.services.vertex_claude_provider import VertexClaudeProvider
        providers_list.append(ProviderInfo(
            name="vertex_claude",
            default_model=AVAILABLE_PROVIDERS["vertex_claude"],
            eu_compliant=True,
            models=VertexClaudeProvider.list_models(),
            status="available"
        ))
    except Exception:
        providers_list.append(ProviderInfo(
            name="vertex_claude",
            default_model=AVAILABLE_PROVIDERS["vertex_claude"],
            eu_compliant=True,
            models=[],
            status="not_configured"
        ))

    # Vertex AI Gemini (EU)
    try:
        from app.services.vertex_gemini_provider import VertexGeminiProvider
        providers_list.append(ProviderInfo(
            name="vertex_gemini",
            default_model=AVAILABLE_PROVIDERS["vertex_gemini"],
            eu_compliant=True,
            models=VertexGeminiProvider.list_models(),
            status="available"
        ))
    except Exception:
        providers_list.append(ProviderInfo(
            name="vertex_gemini",
            default_model=AVAILABLE_PROVIDERS["vertex_gemini"],
            eu_compliant=True,
            models=[],
            status="not_configured"
        ))

    return ProvidersResponse(providers=providers_list)
