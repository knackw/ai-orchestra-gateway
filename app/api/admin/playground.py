"""
Admin Playground API for testing AI models.

Provides endpoints for:
- Testing AI generation with different providers/models
- Streaming responses via Server-Sent Events (SSE)
- Tracking token usage and costs
- Admin-only access (no billing deduction)
- Resilient gateway with circuit breaker support
"""

import logging
import time
import json
import asyncio
from typing import Optional, AsyncGenerator

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.api.v1.generate import get_provider_instance, AVAILABLE_PROVIDERS, EU_PROVIDERS
from app.services.ai_gateway import ProviderAPIError
from app.services.privacy import DataPrivacyShield
from app.services.resilient_gateway import (
    ResilientAIGateway,
    RetryConfig,
    FailoverConfig,
    ProviderHealth,
)
from app.services.scaleway_provider import SCALEWAY_MODELS, ModelCapability

logger = logging.getLogger(__name__)

router = APIRouter()

# Initialize resilient gateway for playground
_playground_gateway: ResilientAIGateway | None = None


def get_playground_gateway() -> ResilientAIGateway:
    """Get or create the playground resilient gateway."""
    global _playground_gateway
    if _playground_gateway is None:
        _playground_gateway = ResilientAIGateway(
            retry_config=RetryConfig(
                max_retries=2,
                initial_delay=0.5,
                max_delay=5.0,
            ),
            failover_config=FailoverConfig(
                primary_provider="scaleway",
                secondary_provider="anthropic",
                enable_failover=True,
            ),
        )
    return _playground_gateway


# Cost per 1M tokens (approximate, should be configurable)
MODEL_COSTS = {
    # Anthropic
    "claude-3-5-sonnet-20241022": {"input": 3.00, "output": 15.00},
    "claude-3-opus-20240229": {"input": 15.00, "output": 75.00},
    "claude-3-haiku-20240307": {"input": 0.25, "output": 1.25},
    # Scaleway - All models from scaleway_provider.py
    "llama-3.1-8b-instruct": {"input": 0.10, "output": 0.10},
    "llama-3.3-70b-instruct": {"input": 0.50, "output": 0.50},
    "mistral-small-3.2-24b-instruct-2506": {"input": 0.20, "output": 0.20},
    "qwen3-235b-a22b-instruct-2507": {"input": 0.80, "output": 0.80},
    "qwen3-coder-30b-a3b-instruct": {"input": 0.30, "output": 0.30},
    "deepseek-r1-distill-llama-70b": {"input": 0.40, "output": 0.40},
    "mistral-nemo-instruct-2407": {"input": 0.15, "output": 0.15},
    "gemma-3-27b-it": {"input": 0.25, "output": 0.25},
    "gpt-oss-120b": {"input": 0.60, "output": 0.60},
    "holo2-30b-a3b": {"input": 0.30, "output": 0.30},
    "pixtral-12b-2409": {"input": 0.20, "output": 0.20},
    "voxtral-small-24b-2507": {"input": 0.25, "output": 0.25},
    # Vertex AI Claude
    "claude-3-5-sonnet-v2@20241022": {"input": 3.00, "output": 15.00},
    # Vertex AI Gemini
    "gemini-1.5-flash-002": {"input": 0.075, "output": 0.30},
    "gemini-1.5-pro-002": {"input": 1.25, "output": 5.00},
}

# Error codes for frontend handling
class PlaygroundErrorCode:
    """Standard error codes for playground API."""
    INVALID_PROVIDER = "INVALID_PROVIDER"
    INVALID_MODEL = "INVALID_MODEL"
    RATE_LIMITED = "RATE_LIMITED"
    INSUFFICIENT_CREDITS = "INSUFFICIENT_CREDITS"
    CIRCUIT_OPEN = "CIRCUIT_OPEN"
    PROVIDER_UNAVAILABLE = "PROVIDER_UNAVAILABLE"
    GENERATION_FAILED = "GENERATION_FAILED"
    TIMEOUT = "TIMEOUT"


class PlaygroundRequest(BaseModel):
    """Request model for playground generation."""

    provider: str = Field(
        ...,
        description="Provider name (anthropic, scaleway, vertex_claude, vertex_gemini)"
    )
    model: str = Field(
        ...,
        description="Model name to use"
    )
    prompt: str = Field(
        ...,
        min_length=1,
        max_length=50000,
        description="User prompt for AI generation"
    )
    system_prompt: Optional[str] = Field(
        default=None,
        max_length=10000,
        description="Optional system prompt"
    )
    temperature: float = Field(
        default=0.7,
        ge=0,
        le=2,
        description="Temperature for generation (0-2)"
    )
    max_tokens: int = Field(
        default=1000,
        ge=1,
        le=16384,
        description="Maximum tokens to generate (1-16384, model-dependent)"
    )
    top_p: float = Field(
        default=0.9,
        ge=0,
        le=1,
        description="Nucleus sampling: only tokens with cumulative probability up to top_p are considered (0-1)"
    )
    stream: bool = Field(
        default=False,
        description="Enable streaming response via SSE"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "provider": "scaleway",
                "model": "llama-3.3-70b-instruct",
                "prompt": "Explain quantum computing in simple terms",
                "system_prompt": "You are a helpful assistant",
                "temperature": 0.7,
                "max_tokens": 1000,
                "top_p": 0.9,
                "stream": False,
            }
        }


class TokenUsage(BaseModel):
    """Token usage breakdown."""
    input: int
    output: int
    total: int


class CostBreakdown(BaseModel):
    """Cost breakdown for the request."""
    input_cost: float
    output_cost: float
    total_cost: float


class PlaygroundResponse(BaseModel):
    """Response model for playground generation."""

    response: str = Field(..., description="Generated AI response")
    tokens_used: TokenUsage = Field(..., description="Token usage breakdown")
    model: str = Field(..., description="Model used")
    provider: str = Field(..., description="Provider used")
    duration_ms: int = Field(..., description="Generation duration in milliseconds")
    cost: CostBreakdown = Field(..., description="Cost breakdown")
    pii_detected: bool = Field(default=False, description="Whether PII was detected in prompt")
    eu_compliant: bool = Field(..., description="Whether provider is EU-compliant")
    fallback_used: bool = Field(default=False, description="Whether a fallback provider was used")
    retry_count: int = Field(default=0, description="Number of retries before success")

    class Config:
        json_schema_extra = {
            "example": {
                "response": "Quantum computing is...",
                "tokens_used": {"input": 50, "output": 200, "total": 250},
                "model": "llama-3.3-70b-instruct",
                "provider": "scaleway",
                "duration_ms": 1500,
                "cost": {"input_cost": 0.00015, "output_cost": 0.003, "total_cost": 0.00315},
                "pii_detected": False,
                "eu_compliant": True,
                "fallback_used": False,
                "retry_count": 0,
            }
        }


class PlaygroundError(BaseModel):
    """Structured error response for playground."""
    error_code: str = Field(..., description="Machine-readable error code")
    message: str = Field(..., description="Human-readable error message")
    provider: Optional[str] = Field(None, description="Provider that failed")
    retry_after: Optional[int] = Field(None, description="Seconds to wait before retry (for rate limits)")
    circuit_status: Optional[str] = Field(None, description="Circuit breaker status if applicable")


def calculate_cost(model: str, input_tokens: int, output_tokens: int) -> CostBreakdown:
    """Calculate cost based on model and token usage."""
    costs = MODEL_COSTS.get(model, {"input": 1.0, "output": 1.0})

    # Cost per 1M tokens, convert to actual cost
    input_cost = (input_tokens / 1_000_000) * costs["input"]
    output_cost = (output_tokens / 1_000_000) * costs["output"]

    return CostBreakdown(
        input_cost=input_cost,
        output_cost=output_cost,
        total_cost=input_cost + output_cost
    )


def create_error_response(
    error_code: str,
    message: str,
    status_code: int,
    provider: str = None,
    retry_after: int = None,
    circuit_status: str = None,
) -> HTTPException:
    """Create a structured error response."""
    error = PlaygroundError(
        error_code=error_code,
        message=message,
        provider=provider,
        retry_after=retry_after,
        circuit_status=circuit_status,
    )
    return HTTPException(
        status_code=status_code,
        detail=error.model_dump(),
    )


def get_model_max_tokens(provider: str, model: str) -> int:
    """Get the maximum output tokens for a specific model."""
    # Check Scaleway models first
    if provider == "scaleway" and model in SCALEWAY_MODELS:
        return SCALEWAY_MODELS[model].max_output_tokens

    # Default limits per provider
    provider_defaults = {
        "anthropic": 8192,
        "scaleway": 4096,
        "vertex_claude": 8192,
        "vertex_gemini": 8192,
    }
    return provider_defaults.get(provider, 4096)


async def stream_response(
    request: PlaygroundRequest,
    sanitized_prompt: str,
    pii_found: bool,
    start_time: float,
) -> AsyncGenerator[str, None]:
    """
    Generate streaming response using Server-Sent Events format.

    Yields SSE-formatted events:
    - data: {"type": "chunk", "content": "..."} for content chunks
    - data: {"type": "done", ...} for final metadata
    - data: {"type": "error", ...} for errors
    """
    try:
        # Get provider instance
        provider = get_provider_instance(request.provider, request.model)

        # Build full prompt
        full_prompt = sanitized_prompt
        if request.system_prompt:
            sanitized_system, _ = DataPrivacyShield.sanitize(request.system_prompt)
            full_prompt = f"System: {sanitized_system}\n\nUser: {sanitized_prompt}"

        # For now, we simulate streaming by generating the full response
        # and yielding it in chunks. Real streaming would require provider support.
        # Get model-specific max_tokens limit
        model_max = get_model_max_tokens(request.provider, request.model)
        effective_max_tokens = min(request.max_tokens, model_max)

        try:
            content, output_tokens = await provider.generate(
                full_prompt,
                max_tokens=effective_max_tokens,
                temperature=request.temperature,
                top_p=request.top_p,
            )
        except TypeError:
            # Fallback for providers that don't support extra parameters
            content, output_tokens = await provider.generate(full_prompt)
        except ProviderAPIError as e:
            error_event = {
                "type": "error",
                "error_code": PlaygroundErrorCode.GENERATION_FAILED,
                "message": str(e),
            }
            yield f"data: {json.dumps(error_event)}\n\n"
            return

        # Stream content in chunks
        chunk_size = 50  # characters per chunk
        for i in range(0, len(content), chunk_size):
            chunk = content[i:i + chunk_size]
            chunk_event = {"type": "chunk", "content": chunk}
            yield f"data: {json.dumps(chunk_event)}\n\n"
            await asyncio.sleep(0.01)  # Small delay for realistic streaming feel

        # Calculate final metadata
        duration_ms = int((time.time() - start_time) * 1000)
        input_tokens = len(full_prompt) // 4
        cost = calculate_cost(request.model, input_tokens, output_tokens)
        is_eu_compliant = request.provider in EU_PROVIDERS

        # Send done event with metadata
        done_event = {
            "type": "done",
            "tokens_used": {
                "input": input_tokens,
                "output": output_tokens,
                "total": input_tokens + output_tokens,
            },
            "model": request.model,
            "provider": request.provider,
            "duration_ms": duration_ms,
            "cost": {
                "input_cost": cost.input_cost,
                "output_cost": cost.output_cost,
                "total_cost": cost.total_cost,
            },
            "pii_detected": pii_found,
            "eu_compliant": is_eu_compliant,
        }
        yield f"data: {json.dumps(done_event)}\n\n"

    except Exception as e:
        logger.error(f"Streaming error: {e}")
        error_event = {
            "type": "error",
            "error_code": PlaygroundErrorCode.GENERATION_FAILED,
            "message": "Streaming generation failed",
        }
        yield f"data: {json.dumps(error_event)}\n\n"


@router.post("/playground/generate")
async def generate_playground(request: PlaygroundRequest):
    """
    Generate AI response in playground mode.

    This is an admin-only endpoint for testing AI models without billing.
    PII is still sanitized for safety. Supports both regular and streaming responses.

    Args:
        request: PlaygroundRequest with provider, model, prompt, etc.

    Returns:
        PlaygroundResponse with generated text, token usage, and cost estimate
        OR StreamingResponse with SSE events if stream=True

    Raises:
        HTTPException 400: Invalid provider or model
        HTTPException 429: Rate limited
        HTTPException 503: Circuit breaker open / Provider unavailable
        HTTPException 500: Generation failed
    """
    start_time = time.time()

    try:
        # Validate provider
        if request.provider not in AVAILABLE_PROVIDERS:
            raise create_error_response(
                error_code=PlaygroundErrorCode.INVALID_PROVIDER,
                message=f"Invalid provider '{request.provider}'. Available: {list(AVAILABLE_PROVIDERS.keys())}",
                status_code=400,
                provider=request.provider,
            )

        # Validate model max_tokens against model limits
        model_max = get_model_max_tokens(request.provider, request.model)
        effective_max_tokens = min(request.max_tokens, model_max)
        if request.max_tokens > model_max:
            logger.warning(
                f"Requested max_tokens={request.max_tokens} exceeds model limit={model_max}, "
                f"capping to {model_max}"
            )

        # Sanitize prompt for PII (still do this for safety)
        sanitized_prompt, pii_found = DataPrivacyShield.sanitize(request.prompt)

        if pii_found:
            logger.warning("PII detected in playground prompt")

        # Handle streaming response
        if request.stream:
            return StreamingResponse(
                stream_response(request, sanitized_prompt, pii_found, start_time),
                media_type="text/event-stream",
                headers={
                    "Cache-Control": "no-cache",
                    "Connection": "keep-alive",
                    "X-Accel-Buffering": "no",
                },
            )

        # Add system prompt if provided
        full_prompt = sanitized_prompt
        if request.system_prompt:
            sanitized_system, _ = DataPrivacyShield.sanitize(request.system_prompt)
            full_prompt = f"System: {sanitized_system}\n\nUser: {sanitized_prompt}"

        # Get provider instance
        provider = get_provider_instance(request.provider, request.model)

        # Check circuit breaker status via resilient gateway
        gateway = get_playground_gateway()
        provider_status = gateway._get_provider_status(request.provider)

        if provider_status.health == ProviderHealth.UNHEALTHY:
            circuit_open_until = provider_status.circuit_open_until
            retry_after = None
            if circuit_open_until:
                from datetime import datetime
                retry_after = max(0, int((circuit_open_until - datetime.now()).total_seconds()))

            raise create_error_response(
                error_code=PlaygroundErrorCode.CIRCUIT_OPEN,
                message=f"Provider '{request.provider}' is temporarily unavailable due to repeated failures",
                status_code=503,
                provider=request.provider,
                retry_after=retry_after,
                circuit_status="open",
            )

        # Generate response with retry tracking
        retry_count = 0
        fallback_used = False
        actual_provider = request.provider

        try:
            content, output_tokens = await provider.generate(
                full_prompt,
                max_tokens=effective_max_tokens,
                temperature=request.temperature,
                top_p=request.top_p,
            )
            provider_status.record_success()
        except ProviderAPIError as e:
            provider_status.record_failure()
            error_str = str(e).lower()

            # Check for rate limiting
            if "rate limit" in error_str or "429" in error_str:
                raise create_error_response(
                    error_code=PlaygroundErrorCode.RATE_LIMITED,
                    message="Rate limit exceeded. Please wait before trying again.",
                    status_code=429,
                    provider=request.provider,
                    retry_after=60,
                )

            # Check for timeout
            if "timeout" in error_str:
                raise create_error_response(
                    error_code=PlaygroundErrorCode.TIMEOUT,
                    message="Request timed out. Try a shorter prompt or different model.",
                    status_code=504,
                    provider=request.provider,
                )

            logger.error(f"Provider API error in playground: {e}")
            raise create_error_response(
                error_code=PlaygroundErrorCode.GENERATION_FAILED,
                message=f"AI generation failed: {str(e)}",
                status_code=500,
                provider=request.provider,
            )
        except TypeError:
            # Fallback for providers that don't support extra parameters
            content, output_tokens = await provider.generate(full_prompt)
            provider_status.record_success()

        # Calculate duration
        duration_ms = int((time.time() - start_time) * 1000)

        # Estimate input tokens (rough: 1 token ≈ 4 chars)
        input_tokens = len(full_prompt) // 4

        # Calculate cost
        cost = calculate_cost(request.model, input_tokens, output_tokens)

        # Check EU compliance
        is_eu_compliant = actual_provider in EU_PROVIDERS

        logger.info(
            f"Playground generation: provider={actual_provider}, model={request.model}, "
            f"input_tokens={input_tokens}, output_tokens={output_tokens}, "
            f"duration_ms={duration_ms}, cost={cost.total_cost:.6f}, "
            f"top_p={request.top_p}"
        )

        return PlaygroundResponse(
            response=content,
            tokens_used=TokenUsage(
                input=input_tokens,
                output=output_tokens,
                total=input_tokens + output_tokens
            ),
            model=request.model,
            provider=actual_provider,
            duration_ms=duration_ms,
            cost=cost,
            pii_detected=pii_found,
            eu_compliant=is_eu_compliant,
            fallback_used=fallback_used,
            retry_count=retry_count,
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in playground: {e}")
        raise create_error_response(
            error_code=PlaygroundErrorCode.GENERATION_FAILED,
            message="Internal server error during generation",
            status_code=500,
        )


class ProviderModel(BaseModel):
    """Model information."""
    name: str
    display_name: str
    max_tokens: int
    context_window: int = 0
    cost_per_1m_input: float
    cost_per_1m_output: float
    supports_streaming: bool = True
    supports_vision: bool = False
    supports_audio: bool = False
    capabilities: list[str] = []


class ProviderWithModels(BaseModel):
    """Provider with available models."""
    id: str
    name: str
    type: str
    is_active: bool
    eu_compliant: bool
    models: list[ProviderModel]


class ProviderHealthStatus(BaseModel):
    """Provider health status information."""
    provider: str
    health: str
    consecutive_failures: int
    circuit_open_until: Optional[str] = None


@router.get("/playground/providers", response_model=list[ProviderWithModels])
async def list_playground_providers():
    """
    List all available providers and models for the playground.

    Returns provider configurations with their available models,
    including cost information, capabilities, and max tokens.
    Dynamically generates Scaleway models from SCALEWAY_MODELS.
    """
    providers = []

    # Anthropic
    providers.append(ProviderWithModels(
        id="anthropic",
        name="Anthropic",
        type="anthropic",
        is_active=True,
        eu_compliant=False,
        models=[
            ProviderModel(
                name="claude-3-5-sonnet-20241022",
                display_name="Claude 3.5 Sonnet",
                max_tokens=8192,
                context_window=200000,
                cost_per_1m_input=3.00,
                cost_per_1m_output=15.00,
                supports_streaming=True,
                supports_vision=True,
                capabilities=["chat", "vision"],
            ),
            ProviderModel(
                name="claude-3-opus-20240229",
                display_name="Claude 3 Opus",
                max_tokens=4096,
                context_window=200000,
                cost_per_1m_input=15.00,
                cost_per_1m_output=75.00,
                supports_streaming=True,
                supports_vision=True,
                capabilities=["chat", "vision"],
            ),
            ProviderModel(
                name="claude-3-haiku-20240307",
                display_name="Claude 3 Haiku",
                max_tokens=4096,
                context_window=200000,
                cost_per_1m_input=0.25,
                cost_per_1m_output=1.25,
                supports_streaming=True,
                supports_vision=True,
                capabilities=["chat", "vision"],
            ),
        ]
    ))

    # Scaleway (EU) - Dynamically from SCALEWAY_MODELS
    scaleway_models = []
    for model_id, model_info in SCALEWAY_MODELS.items():
        # Only include chat-capable models in playground
        if ModelCapability.CHAT not in model_info.capabilities:
            continue

        costs = MODEL_COSTS.get(model_id, {"input": 0.10, "output": 0.10})
        capabilities = [cap.value for cap in model_info.capabilities]

        scaleway_models.append(ProviderModel(
            name=model_id,
            display_name=model_info.name,
            max_tokens=model_info.max_output_tokens,
            context_window=model_info.context_window,
            cost_per_1m_input=costs["input"],
            cost_per_1m_output=costs["output"],
            supports_streaming=True,
            supports_vision=ModelCapability.VISION in model_info.capabilities,
            supports_audio=ModelCapability.AUDIO in model_info.capabilities,
            capabilities=capabilities,
        ))

    providers.append(ProviderWithModels(
        id="scaleway",
        name="Scaleway (EU)",
        type="scaleway",
        is_active=True,
        eu_compliant=True,
        models=scaleway_models,
    ))

    # Vertex AI Claude (EU)
    providers.append(ProviderWithModels(
        id="vertex_claude",
        name="Vertex AI Claude (EU)",
        type="vertex_claude",
        is_active=True,
        eu_compliant=True,
        models=[
            ProviderModel(
                name="claude-3-5-sonnet-v2@20241022",
                display_name="Claude 3.5 Sonnet v2",
                max_tokens=8192,
                context_window=200000,
                cost_per_1m_input=3.00,
                cost_per_1m_output=15.00,
                supports_streaming=True,
                supports_vision=True,
                capabilities=["chat", "vision"],
            ),
        ]
    ))

    # Vertex AI Gemini (EU)
    providers.append(ProviderWithModels(
        id="vertex_gemini",
        name="Vertex AI Gemini (EU)",
        type="vertex_gemini",
        is_active=True,
        eu_compliant=True,
        models=[
            ProviderModel(
                name="gemini-1.5-flash-002",
                display_name="Gemini 1.5 Flash",
                max_tokens=8192,
                context_window=1000000,
                cost_per_1m_input=0.075,
                cost_per_1m_output=0.30,
                supports_streaming=True,
                supports_vision=True,
                capabilities=["chat", "vision"],
            ),
            ProviderModel(
                name="gemini-1.5-pro-002",
                display_name="Gemini 1.5 Pro",
                max_tokens=8192,
                context_window=2000000,
                cost_per_1m_input=1.25,
                cost_per_1m_output=5.00,
                supports_streaming=True,
                supports_vision=True,
                capabilities=["chat", "vision"],
            ),
        ]
    ))

    return providers


@router.get("/playground/health", response_model=list[ProviderHealthStatus])
async def get_playground_health():
    """
    Get health status of all providers.

    Returns circuit breaker status and failure counts for each provider.
    """
    gateway = get_playground_gateway()
    health_data = gateway.get_provider_health()

    statuses = []
    for provider_name, status in health_data.items():
        statuses.append(ProviderHealthStatus(
            provider=provider_name,
            health=status["health"],
            consecutive_failures=status["consecutive_failures"],
            circuit_open_until=status.get("circuit_open_until"),
        ))

    return statuses


@router.post("/playground/reset-circuit/{provider}")
async def reset_provider_circuit(provider: str):
    """
    Reset the circuit breaker for a specific provider.

    This allows retrying a provider that was marked as unhealthy.
    """
    gateway = get_playground_gateway()
    gateway.reset_provider_status(provider)
    return {"message": f"Circuit breaker reset for provider '{provider}'"}
