"""
LLM Provider Configuration API.

SEC-009: Provides CRUD endpoints for managing LLM providers and models.
All endpoints require admin authentication via X-Admin-Key header.

Includes tenant-specific LLM configuration management.
"""

import logging
from typing import Optional, List
from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field

from app.core.admin_auth import get_admin_user
from app.core.database import get_supabase_client
from app.core.rbac import UserRole

logger = logging.getLogger(__name__)

router = APIRouter()


# --- Pydantic Models ---

class LLMModelResponse(BaseModel):
    """Model information response."""
    id: str
    provider_id: str
    name: str
    display_name: str
    max_tokens: int
    supports_streaming: bool
    supports_function_calling: bool
    default_temperature: float
    default_max_tokens: int
    is_active: bool
    created_at: str


class LLMProviderResponse(BaseModel):
    """Provider information response."""
    id: str
    name: str
    type: str
    api_key_encrypted: str = "***"
    base_url: Optional[str] = None
    is_active: bool
    eu_only: bool
    models: list[LLMModelResponse] = []
    created_at: str
    updated_at: str


class CreateProviderRequest(BaseModel):
    """Request to create a new provider."""
    name: str = Field(..., min_length=1, max_length=100)
    type: str = Field(..., description="Provider type: anthropic, scaleway, openai, custom")
    api_key: str = Field(..., min_length=1, description="API key for the provider")
    base_url: Optional[str] = Field(None, description="Custom base URL")
    eu_only: bool = Field(default=False, description="EU-only provider flag")


class UpdateProviderRequest(BaseModel):
    """Request to update a provider."""
    name: Optional[str] = None
    api_key: Optional[str] = None
    base_url: Optional[str] = None
    is_active: Optional[bool] = None
    eu_only: Optional[bool] = None


class CreateModelRequest(BaseModel):
    """Request to create a new model."""
    provider_id: str = Field(..., description="ID of the provider")
    name: str = Field(..., min_length=1, max_length=100, description="Model identifier")
    display_name: str = Field(..., min_length=1, max_length=100, description="Display name")
    max_tokens: int = Field(default=4096, ge=1, le=200000)
    supports_streaming: bool = Field(default=True)
    supports_function_calling: bool = Field(default=False)
    default_temperature: float = Field(default=0.7, ge=0, le=2)
    default_max_tokens: int = Field(default=1000, ge=1, le=100000)


class UpdateModelRequest(BaseModel):
    """Request to update a model."""
    display_name: Optional[str] = None
    max_tokens: Optional[int] = None
    supports_streaming: Optional[bool] = None
    supports_function_calling: Optional[bool] = None
    default_temperature: Optional[float] = None
    default_max_tokens: Optional[int] = None
    is_active: Optional[bool] = None


# --- Tenant LLM Config Models ---

class TenantModelConfig(BaseModel):
    """Tenant-specific model configuration."""
    model_id: str
    enabled: bool
    rate_limit: Optional[int] = None
    max_tokens: Optional[int] = None
    custom_pricing: Optional[float] = None


class TenantLLMConfigRequest(BaseModel):
    """Request to update tenant LLM configuration."""
    configs: List[TenantModelConfig]


class TenantLLMConfigResponse(BaseModel):
    """Response for tenant LLM configuration."""
    id: str
    tenant_id: str
    name: str
    provider: str
    model: str
    max_tokens: int
    temperature: float
    top_p: float
    streaming_enabled: bool
    eu_only: bool
    is_active: bool
    is_default: bool
    created_at: str
    updated_at: str


# --- Helper Functions ---

def _get_default_providers() -> list[dict]:
    """Get default provider configurations."""
    now = datetime.now(timezone.utc).isoformat()
    return [
        {
            "id": "anthropic",
            "name": "Anthropic",
            "type": "anthropic",
            "api_key_encrypted": "***",
            "base_url": "https://api.anthropic.com",
            "is_active": True,
            "eu_only": False,
            "created_at": now,
            "updated_at": now,
        },
        {
            "id": "scaleway",
            "name": "Scaleway (EU)",
            "type": "scaleway",
            "api_key_encrypted": "***",
            "base_url": "https://api.scaleway.ai",
            "is_active": True,
            "eu_only": True,
            "created_at": now,
            "updated_at": now,
        },
        {
            "id": "vertex_claude",
            "name": "Vertex AI Claude (EU)",
            "type": "vertex_claude",
            "api_key_encrypted": "***",
            "base_url": "https://europe-west1-aiplatform.googleapis.com",
            "is_active": True,
            "eu_only": True,
            "created_at": now,
            "updated_at": now,
        },
        {
            "id": "vertex_gemini",
            "name": "Vertex AI Gemini (EU)",
            "type": "vertex_gemini",
            "api_key_encrypted": "***",
            "base_url": "https://europe-west1-aiplatform.googleapis.com",
            "is_active": True,
            "eu_only": True,
            "created_at": now,
            "updated_at": now,
        },
    ]


def _get_default_models() -> list[dict]:
    """Get default model configurations."""
    now = datetime.now(timezone.utc).isoformat()
    return [
        # Anthropic models
        {"id": "anthropic-sonnet", "provider_id": "anthropic", "name": "claude-3-5-sonnet-20241022",
         "display_name": "Claude 3.5 Sonnet", "max_tokens": 8192, "supports_streaming": True,
         "supports_function_calling": True, "default_temperature": 0.7, "default_max_tokens": 1000,
         "is_active": True, "created_at": now},
        {"id": "anthropic-opus", "provider_id": "anthropic", "name": "claude-3-opus-20240229",
         "display_name": "Claude 3 Opus", "max_tokens": 4096, "supports_streaming": True,
         "supports_function_calling": True, "default_temperature": 0.7, "default_max_tokens": 1000,
         "is_active": True, "created_at": now},
        {"id": "anthropic-haiku", "provider_id": "anthropic", "name": "claude-3-haiku-20240307",
         "display_name": "Claude 3 Haiku", "max_tokens": 4096, "supports_streaming": True,
         "supports_function_calling": True, "default_temperature": 0.7, "default_max_tokens": 1000,
         "is_active": True, "created_at": now},
        # Scaleway models
        {"id": "scaleway-llama-8b", "provider_id": "scaleway", "name": "llama-3.1-8b-instruct",
         "display_name": "Llama 3.1 8B", "max_tokens": 4096, "supports_streaming": True,
         "supports_function_calling": False, "default_temperature": 0.7, "default_max_tokens": 1000,
         "is_active": True, "created_at": now},
        {"id": "scaleway-llama-70b", "provider_id": "scaleway", "name": "llama-3.3-70b-instruct",
         "display_name": "Llama 3.3 70B", "max_tokens": 4096, "supports_streaming": True,
         "supports_function_calling": False, "default_temperature": 0.7, "default_max_tokens": 1000,
         "is_active": True, "created_at": now},
        # Vertex Claude models
        {"id": "vertex-claude-sonnet", "provider_id": "vertex_claude", "name": "claude-3-5-sonnet-v2@20241022",
         "display_name": "Claude 3.5 Sonnet v2", "max_tokens": 8192, "supports_streaming": True,
         "supports_function_calling": True, "default_temperature": 0.7, "default_max_tokens": 1000,
         "is_active": True, "created_at": now},
        # Vertex Gemini models
        {"id": "vertex-gemini-flash", "provider_id": "vertex_gemini", "name": "gemini-1.5-flash-002",
         "display_name": "Gemini 1.5 Flash", "max_tokens": 8192, "supports_streaming": True,
         "supports_function_calling": True, "default_temperature": 0.7, "default_max_tokens": 1000,
         "is_active": True, "created_at": now},
        {"id": "vertex-gemini-pro", "provider_id": "vertex_gemini", "name": "gemini-1.5-pro-002",
         "display_name": "Gemini 1.5 Pro", "max_tokens": 8192, "supports_streaming": True,
         "supports_function_calling": True, "default_temperature": 0.7, "default_max_tokens": 1000,
         "is_active": True, "created_at": now},
    ]


# --- Provider Endpoints (SEC-009: Auth required) ---

@router.get("/llm-config/providers", response_model=list[LLMProviderResponse])
async def list_providers(
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    List all LLM providers with their models.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Try to get from database first
        result = client.table("llm_providers").select("*").execute()

        if result.data:
            providers = []
            for provider in result.data:
                # Get models for this provider
                models_result = client.table("llm_models").select("*").eq(
                    "provider_id", provider["id"]
                ).execute()

                models = [LLMModelResponse(**m) for m in (models_result.data or [])]
                providers.append(LLMProviderResponse(**provider, models=models))
            return providers
    except Exception as e:
        logger.warning(f"Database query failed, using defaults: {e}")

    # Fall back to default providers
    providers = _get_default_providers()
    models = _get_default_models()

    result = []
    for provider in providers:
        provider_models = [
            LLMModelResponse(**m)
            for m in models
            if m["provider_id"] == provider["id"]
        ]
        result.append(LLMProviderResponse(**provider, models=provider_models))

    return result


@router.get("/llm-config/providers/{provider_id}", response_model=LLMProviderResponse)
async def get_provider(
    provider_id: str,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Get a specific provider by ID.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        result = client.table("llm_providers").select("*").eq("id", provider_id).execute()

        if result.data:
            provider = result.data[0]
            models_result = client.table("llm_models").select("*").eq(
                "provider_id", provider_id
            ).execute()
            models = [LLMModelResponse(**m) for m in (models_result.data or [])]
            return LLMProviderResponse(**provider, models=models)
    except Exception as e:
        logger.warning(f"Database query failed: {e}")

    # Fall back to defaults
    providers = {p["id"]: p for p in _get_default_providers()}
    if provider_id not in providers:
        raise HTTPException(status_code=404, detail="Provider not found")

    provider = providers[provider_id]
    models = [
        LLMModelResponse(**m)
        for m in _get_default_models()
        if m["provider_id"] == provider_id
    ]

    return LLMProviderResponse(**provider, models=models)


@router.post("/llm-config/providers", response_model=LLMProviderResponse)
async def create_provider(
    request: CreateProviderRequest,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Create a new LLM provider.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)
        now = datetime.now(timezone.utc).isoformat()

        provider_data = {
            "name": request.name,
            "type": request.type,
            "api_key_encrypted": "***",  # TODO: Actually encrypt
            "base_url": request.base_url,
            "is_active": True,
            "eu_only": request.eu_only,
            "created_at": now,
            "updated_at": now,
        }

        result = client.table("llm_providers").insert(provider_data).execute()

        if result.data:
            logger.info(f"Created provider: {result.data[0]['id']} ({request.name})")
            return LLMProviderResponse(**result.data[0], models=[])
    except Exception as e:
        logger.error(f"Failed to create provider: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create provider: {str(e)}")

    raise HTTPException(status_code=500, detail="Failed to create provider")


@router.patch("/llm-config/providers/{provider_id}", response_model=LLMProviderResponse)
async def update_provider(
    provider_id: str,
    request: UpdateProviderRequest,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Update an existing provider.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        update_data = {k: v for k, v in request.model_dump().items() if v is not None}
        if "api_key" in update_data:
            update_data["api_key_encrypted"] = "***"  # TODO: Encrypt
            del update_data["api_key"]

        update_data["updated_at"] = datetime.now(timezone.utc).isoformat()

        result = client.table("llm_providers").update(update_data).eq(
            "id", provider_id
        ).execute()

        if result.data:
            models_result = client.table("llm_models").select("*").eq(
                "provider_id", provider_id
            ).execute()
            models = [LLMModelResponse(**m) for m in (models_result.data or [])]

            logger.info(f"Updated provider: {provider_id}")
            return LLMProviderResponse(**result.data[0], models=models)
    except Exception as e:
        logger.error(f"Failed to update provider: {e}")

    raise HTTPException(status_code=404, detail="Provider not found")


@router.delete("/llm-config/providers/{provider_id}")
async def delete_provider(
    provider_id: str,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Delete a provider and its models.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        # Delete associated models first
        client.table("llm_models").delete().eq("provider_id", provider_id).execute()

        # Delete provider
        result = client.table("llm_providers").delete().eq("id", provider_id).execute()

        if result.data:
            logger.info(f"Deleted provider: {provider_id}")
            return {"message": "Provider deleted successfully"}
    except Exception as e:
        logger.error(f"Failed to delete provider: {e}")

    raise HTTPException(status_code=404, detail="Provider not found")


# --- Model Endpoints (SEC-009: Auth required) ---

@router.get("/llm-config/models", response_model=list[LLMModelResponse])
async def list_models(
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    List all LLM models.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)
        result = client.table("llm_models").select("*").execute()

        if result.data:
            return [LLMModelResponse(**m) for m in result.data]
    except Exception as e:
        logger.warning(f"Database query failed, using defaults: {e}")

    return [LLMModelResponse(**m) for m in _get_default_models()]


@router.get("/llm-config/models/{model_id}", response_model=LLMModelResponse)
async def get_model(
    model_id: str,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Get a specific model by ID.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)
        result = client.table("llm_models").select("*").eq("id", model_id).execute()

        if result.data:
            return LLMModelResponse(**result.data[0])
    except Exception as e:
        logger.warning(f"Database query failed: {e}")

    # Check defaults
    models = {m["id"]: m for m in _get_default_models()}
    if model_id in models:
        return LLMModelResponse(**models[model_id])

    raise HTTPException(status_code=404, detail="Model not found")


@router.post("/llm-config/models", response_model=LLMModelResponse)
async def create_model(
    request: CreateModelRequest,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Create a new LLM model for a provider.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)
        now = datetime.now(timezone.utc).isoformat()

        model_data = {
            "provider_id": request.provider_id,
            "name": request.name,
            "display_name": request.display_name,
            "max_tokens": request.max_tokens,
            "supports_streaming": request.supports_streaming,
            "supports_function_calling": request.supports_function_calling,
            "default_temperature": request.default_temperature,
            "default_max_tokens": request.default_max_tokens,
            "is_active": True,
            "created_at": now,
        }

        result = client.table("llm_models").insert(model_data).execute()

        if result.data:
            logger.info(f"Created model: {result.data[0]['id']} ({request.name})")
            return LLMModelResponse(**result.data[0])
    except Exception as e:
        logger.error(f"Failed to create model: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create model: {str(e)}")

    raise HTTPException(status_code=500, detail="Failed to create model")


@router.patch("/llm-config/models/{model_id}", response_model=LLMModelResponse)
async def update_model(
    model_id: str,
    request: UpdateModelRequest,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Update an existing model.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        update_data = {k: v for k, v in request.model_dump().items() if v is not None}

        result = client.table("llm_models").update(update_data).eq("id", model_id).execute()

        if result.data:
            logger.info(f"Updated model: {model_id}")
            return LLMModelResponse(**result.data[0])
    except Exception as e:
        logger.error(f"Failed to update model: {e}")

    raise HTTPException(status_code=404, detail="Model not found")


@router.delete("/llm-config/models/{model_id}")
async def delete_model(
    model_id: str,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Delete a model.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)
        result = client.table("llm_models").delete().eq("id", model_id).execute()

        if result.data:
            logger.info(f"Deleted model: {model_id}")
            return {"message": "Model deleted successfully"}
    except Exception as e:
        logger.error(f"Failed to delete model: {e}")

    raise HTTPException(status_code=404, detail="Model not found")


# --- Tenant-Specific LLM Config Endpoints ---

@router.get("/tenants/{tenant_id}/llm-config", response_model=list[TenantLLMConfigResponse])
async def get_tenant_llm_config(
    tenant_id: UUID,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Get LLM configuration for a specific tenant.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.

    Returns all LLM configurations for the tenant, or empty list if none exist.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        result = client.table("llm_configurations").select("*").eq(
            "tenant_id", str(tenant_id)
        ).execute()

        if result.data:
            return [TenantLLMConfigResponse(**config) for config in result.data]

        return []
    except Exception as e:
        logger.error(f"Failed to get tenant LLM config: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get tenant LLM configuration: {str(e)}"
        )


@router.put("/tenants/{tenant_id}/llm-config")
async def update_tenant_llm_config(
    tenant_id: UUID,
    request: TenantLLMConfigRequest,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Update LLM configuration for a specific tenant.

    SEC-009: Requires X-Admin-Key header AND admin/owner role.

    This endpoint manages which models are enabled for a tenant and their
    specific configuration (rate limits, max tokens, custom pricing).
    """
    try:
        client = get_supabase_client(use_service_role=True)
        now = datetime.now(timezone.utc).isoformat()

        # First, verify tenant exists
        tenant_result = client.table("tenants").select("id").eq(
            "id", str(tenant_id)
        ).execute()

        if not tenant_result.data:
            raise HTTPException(status_code=404, detail=f"Tenant {tenant_id} not found")

        # Process each model config
        updated_configs = []

        for config in request.configs:
            # Get model info to determine provider
            model_info = None
            for m in _get_default_models():
                if m["id"] == config.model_id:
                    model_info = m
                    break

            if not model_info:
                logger.warning(f"Model {config.model_id} not found, skipping")
                continue

            # Determine provider from model
            provider = model_info["provider_id"]

            # Check if config already exists
            existing = client.table("llm_configurations").select("id").eq(
                "tenant_id", str(tenant_id)
            ).eq("model", model_info["name"]).execute()

            config_data = {
                "tenant_id": str(tenant_id),
                "name": f"{model_info['display_name']} Config",
                "provider": provider,
                "model": model_info["name"],
                "max_tokens": config.max_tokens or model_info["default_max_tokens"],
                "temperature": model_info["default_temperature"],
                "top_p": 1.0,
                "requests_per_minute": config.rate_limit or 60,
                "streaming_enabled": model_info["supports_streaming"],
                "eu_only": provider in ["scaleway", "vertex_claude", "vertex_gemini"],
                "is_active": config.enabled,
                "is_default": False,
                "updated_at": now,
            }

            if existing.data:
                # Update existing config
                result = client.table("llm_configurations").update(config_data).eq(
                    "id", existing.data[0]["id"]
                ).execute()
            else:
                # Create new config
                config_data["created_at"] = now
                result = client.table("llm_configurations").insert(config_data).execute()

            if result.data:
                updated_configs.append(result.data[0])

        logger.info(f"Updated LLM config for tenant {tenant_id}: {len(updated_configs)} configs")

        return {
            "message": "Tenant LLM configuration updated successfully",
            "configs_updated": len(updated_configs)
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to update tenant LLM config: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update tenant LLM configuration: {str(e)}"
        )


@router.delete("/tenants/{tenant_id}/llm-config")
async def delete_tenant_llm_config(
    tenant_id: UUID,
    admin_user: UserRole = Depends(get_admin_user)
):
    """
    Delete all LLM configurations for a tenant (reset to defaults).

    SEC-009: Requires X-Admin-Key header AND admin/owner role.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        result = client.table("llm_configurations").delete().eq(
            "tenant_id", str(tenant_id)
        ).execute()

        deleted_count = len(result.data) if result.data else 0
        logger.info(f"Deleted {deleted_count} LLM configs for tenant {tenant_id}")

        return {
            "message": "Tenant LLM configuration deleted",
            "configs_deleted": deleted_count
        }
    except Exception as e:
        logger.error(f"Failed to delete tenant LLM config: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete tenant LLM configuration: {str(e)}"
        )


# --- Tenant Config Validation Service ---

async def get_tenant_allowed_models(tenant_id: str) -> list[str]:
    """
    Get list of models allowed for a tenant.

    Returns model names that are enabled for this tenant.
    If no tenant-specific config exists, returns all active models.
    """
    try:
        client = get_supabase_client(use_service_role=True)

        result = client.table("llm_configurations").select("model").eq(
            "tenant_id", tenant_id
        ).eq("is_active", True).execute()

        if result.data:
            return [config["model"] for config in result.data]

        # No tenant-specific config - return all default models
        return [m["name"] for m in _get_default_models() if m["is_active"]]

    except Exception as e:
        logger.warning(f"Failed to get tenant allowed models: {e}")
        # Fallback to all models
        return [m["name"] for m in _get_default_models() if m["is_active"]]


async def validate_tenant_model_access(tenant_id: str, model: str) -> tuple[bool, str]:
    """
    Validate if a tenant can access a specific model.

    Returns:
        Tuple of (is_allowed, error_message)
    """
    allowed_models = await get_tenant_allowed_models(tenant_id)

    if model in allowed_models:
        return True, ""

    return False, f"Model '{model}' is not enabled for this tenant"


async def get_tenant_model_config(tenant_id: str, model: str) -> Optional[dict]:
    """
    Get tenant-specific configuration for a model.

    Returns None if no specific config exists (use defaults).
    """
    try:
        client = get_supabase_client(use_service_role=True)

        result = client.table("llm_configurations").select("*").eq(
            "tenant_id", tenant_id
        ).eq("model", model).eq("is_active", True).execute()

        if result.data:
            return result.data[0]

        return None
    except Exception as e:
        logger.warning(f"Failed to get tenant model config: {e}")
        return None
