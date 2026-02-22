"""
Privacy Shield Test API.

Provides endpoints for testing PII detection and sanitization.
Used by the admin Privacy Test Console for validation.
"""

import logging
import re
from typing import Optional
from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from app.services.privacy import DataPrivacyShield
from app.core.middleware import get_request_id
from app.core.rate_limit import limiter
from app.core.security import get_supabase_client

logger = logging.getLogger(__name__)


async def log_privacy_audit_event(
    request_id: str,
    text_length: int,
    pii_found: bool,
    detection_count: int,
    detection_types: list[str],
    ip_address: str | None = None,
) -> None:
    """Log a privacy test event to the security audit log."""
    try:
        client = get_supabase_client(use_service_role=True)
        client.table("security_audit_events").insert({
            "event_type": "PRIVACY_TEST",
            "event_category": "privacy",
            "severity": "warning" if pii_found else "info",
            "ip_address": ip_address,
            "details": {
                "request_id": request_id,
                "text_length": text_length,
                "pii_found": pii_found,
                "detection_count": detection_count,
                "detection_types": detection_types,
            },
            "success": True,
        }).execute()
    except Exception as e:
        # Don't fail the request if audit logging fails
        logger.warning(f"Failed to log privacy audit event: {e}")

router = APIRouter()


class PIIDetection(BaseModel):
    """Single PII detection result."""
    type: str = Field(..., description="Type of PII detected (email, phone, iban)")
    value: str = Field(..., description="The detected PII value (masked for security)")
    position: int = Field(..., description="Character position in original text")
    length: int = Field(..., description="Length of the detected PII")


class PrivacyTestRequest(BaseModel):
    """Request model for privacy test."""
    text: str = Field(
        ...,
        min_length=1,
        max_length=50000,
        description="Text to test for PII"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "text": "Kontaktieren Sie max@example.com oder +49 123 456789"
            }
        }


class PrivacyTestResponse(BaseModel):
    """Response model for privacy test."""
    has_pii: bool = Field(..., description="Whether any PII was detected")
    detections: list[PIIDetection] = Field(
        default_factory=list,
        description="List of detected PII items"
    )
    sanitized_text: str = Field(..., description="Text with PII replaced by placeholders")
    request_id: str = Field(..., description="Request ID for tracking/debugging")
    detection_count: int = Field(..., description="Total number of PII detections")

    class Config:
        json_schema_extra = {
            "example": {
                "has_pii": True,
                "detections": [
                    {"type": "email", "value": "m**@example.com", "position": 15, "length": 15},
                    {"type": "phone", "value": "+49 *** ***789", "position": 35, "length": 14}
                ],
                "sanitized_text": "Kontaktieren Sie <EMAIL_REMOVED> oder <PHONE_REMOVED>",
                "request_id": "abc123def456",
                "detection_count": 2
            }
        }


def mask_pii_value(value: str, pii_type: str) -> str:
    """
    Mask a PII value for safe display in results.
    Shows partial info for debugging without exposing full PII.
    """
    if pii_type == "email":
        # Show first char + domain: m**@example.com
        if "@" in value:
            local, domain = value.split("@", 1)
            if len(local) > 1:
                return f"{local[0]}**@{domain}"
            return f"***@{domain}"
        return "***@***"

    elif pii_type == "phone":
        # Show prefix and last 3 digits: +49 *** ***789
        digits = re.sub(r'\D', '', value)
        if len(digits) >= 6:
            return f"{value[:4]} *** ***{digits[-3:]}"
        return "*** *** ***"

    elif pii_type == "iban":
        # Show country + last 4: DE** **** **** **** **00
        cleaned = value.replace(" ", "")
        if len(cleaned) >= 6:
            return f"{cleaned[:2]}** **** **** **** **{cleaned[-2:]}"
        return "DE** **** **** **** ****"

    return "***"


def find_pii_positions(text: str) -> list[PIIDetection]:
    """
    Find all PII positions in text with their types.
    Returns detailed detection info without modifying text.
    """
    detections = []

    # Find emails
    for match in DataPrivacyShield.EMAIL_PATTERN.finditer(text):
        detections.append(PIIDetection(
            type="email",
            value=mask_pii_value(match.group(), "email"),
            position=match.start(),
            length=len(match.group())
        ))

    # Find IBANs (before phones to avoid conflicts)
    for match in DataPrivacyShield.IBAN_PATTERN.finditer(text):
        detections.append(PIIDetection(
            type="iban",
            value=mask_pii_value(match.group(), "iban"),
            position=match.start(),
            length=len(match.group())
        ))

    # Find phones
    for match in DataPrivacyShield.PHONE_PATTERN.finditer(text):
        detections.append(PIIDetection(
            type="phone",
            value=mask_pii_value(match.group(), "phone"),
            position=match.start(),
            length=len(match.group())
        ))

    # Sort by position
    detections.sort(key=lambda d: d.position)

    return detections


@router.post("/privacy/test", response_model=PrivacyTestResponse)
@limiter.limit("30/minute")
async def test_privacy_shield(request: Request, body: PrivacyTestRequest):
    """
    Test the Privacy Shield PII detection and sanitization.

    This endpoint allows testing text for PII without sending it to AI providers.
    Useful for validating privacy rules and debugging detection patterns.

    **Supported PII Types:**
    - **Email:** Standard email addresses
    - **Phone:** German phone numbers (+49, 0049, 0 prefix)
    - **IBAN:** German IBANs (DE + 20 digits, with or without spaces)

    **Security:**
    - PII values are masked in the response
    - Request is logged with request ID for audit trail
    - Rate limited to prevent abuse

    **Example Request:**
    ```json
    {
        "text": "Contact max@example.com or call +49 123 456789"
    }
    ```

    **Example Response:**
    ```json
    {
        "has_pii": true,
        "detections": [
            {"type": "email", "value": "m**@example.com", "position": 8, "length": 15}
        ],
        "sanitized_text": "Contact <EMAIL_REMOVED> or call <PHONE_REMOVED>",
        "request_id": "abc123",
        "detection_count": 2
    }
    ```

    Returns:
        PrivacyTestResponse with detection results and sanitized text

    Raises:
        HTTPException 422: Invalid request format
        HTTPException 429: Rate limit exceeded
    """
    # Get request ID for tracking
    request_id = get_request_id() or "unknown"

    # Find all PII with positions
    detections = find_pii_positions(body.text)

    # Sanitize text
    sanitized_text, has_pii = DataPrivacyShield.sanitize(body.text)

    # Log the test (without PII!)
    logger.info(
        f"Privacy test executed: request_id={request_id}, "
        f"text_length={len(body.text)}, "
        f"pii_found={has_pii}, "
        f"detection_count={len(detections)}"
    )

    # Log audit event asynchronously
    detection_types = list(set(d.type for d in detections))
    client_ip = request.client.host if request.client else None
    await log_privacy_audit_event(
        request_id=request_id,
        text_length=len(body.text),
        pii_found=has_pii,
        detection_count=len(detections),
        detection_types=detection_types,
        ip_address=client_ip,
    )

    return PrivacyTestResponse(
        has_pii=has_pii,
        detections=detections,
        sanitized_text=sanitized_text,
        request_id=request_id,
        detection_count=len(detections)
    )


@router.get("/privacy/stats")
@limiter.limit("20/minute")
async def get_privacy_stats(request: Request):
    """
    Get privacy shield statistics and configuration info.

    Returns information about supported PII types and their patterns.
    Useful for documentation and frontend validation.

    Returns:
        Dict with supported PII types and pattern info
    """
    # Get all supported categories from the extended PII patterns
    supported_categories = DataPrivacyShield.get_supported_pii_categories()

    pii_type_info = {
        "email": {"description": "E-Mail Adressen", "examples": ["max@example.com"]},
        "phone": {"description": "Telefonnummern (DE/INT)", "examples": ["+49 123 456789"]},
        "iban": {"description": "IBAN (Europäisch)", "examples": ["DE89370400440532013000"]},
        "credit_card": {"description": "Kreditkartennummern", "examples": ["4111 1111 1111 1111"]},
        "bic": {"description": "BIC/SWIFT Codes", "examples": ["COBADEFFXXX"]},
        "german_id": {"description": "Personalausweis-Nr.", "examples": ["L01X00T471"]},
        "steuer_id": {"description": "Steuer-ID (11 Ziffern)", "examples": ["12345678901"]},
        "sozialversicherung": {"description": "Sozialversicherungs-Nr.", "examples": ["12170266M791"]},
        "passport": {"description": "Reisepass-Nr.", "examples": ["C01X00T47"]},
        "dob": {"description": "Geburtsdatum", "examples": ["15.03.1990"]},
        "address": {"description": "PLZ + Stadt", "examples": ["10115 Berlin"]},
        "street": {"description": "Straßenadresse", "examples": ["Musterstraße 123"]},
        "ipv4": {"description": "IPv4 Adressen", "examples": ["192.168.1.1"]},
        "ipv6": {"description": "IPv6 Adressen", "examples": ["2001:0db8:85a3::8a2e:0370:7334"]},
    }

    supported_types = []
    for category in supported_categories:
        info = pii_type_info.get(category, {"description": category, "examples": []})
        supported_types.append({
            "type": category,
            "description": info["description"],
            "placeholder": DataPrivacyShield.PLACEHOLDERS.get(category, f"<{category.upper()}_REDACTED>"),
            "examples": info["examples"],
        })

    return {
        "supported_types": supported_types,
        "total_categories": len(supported_categories),
        "version": "1.1.0",
        "gdpr_compliant": True,
        "eu_ai_act_compliant": True,
        "high_risk_categories": [
            "german_id", "passport", "sozialversicherung",
            "steuer_id", "credit_card", "iban"
        ],
    }


class PrivacyMetricsRequest(BaseModel):
    """Request model for privacy metrics analysis."""
    text: str = Field(
        ...,
        min_length=1,
        max_length=100000,
        description="Text to analyze for PII metrics"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "text": "Kontaktieren Sie max@example.com, IBAN: DE89370400440532013000"
            }
        }


class PrivacyMetricsResponse(BaseModel):
    """
    DPO-03 Compliance: Quantified PII metrics response.

    Provides technical proof of data minimization for compliance reporting.
    """
    # Basic flags
    pii_found: bool = Field(..., description="Whether any PII was detected")
    request_id: str = Field(..., description="Request ID for tracking")

    # Quantified metrics
    total_pii_instances: int = Field(..., description="Total number of PII instances found")
    pii_categories: dict = Field(..., description="Count per PII category")

    # Size metrics for data minimization proof
    original_length: int = Field(..., description="Original text length in bytes")
    sanitized_length: int = Field(..., description="Sanitized text length in bytes")
    reduction_bytes: int = Field(..., description="Bytes removed during sanitization")
    sanitization_rate: float = Field(..., description="Percentage of text that was PII (0-1)")

    # Risk assessment
    risk_level: str = Field(..., description="Risk level: none, low, medium, high")
    high_risk_pii_found: bool = Field(..., description="Whether high-risk PII was detected")

    # Compliance metadata
    compliance_timestamp: str = Field(..., description="ISO 8601 timestamp of analysis")
    privacy_shield_version: str = Field(..., description="Privacy Shield version used")

    class Config:
        json_schema_extra = {
            "example": {
                "pii_found": True,
                "request_id": "abc123",
                "total_pii_instances": 2,
                "pii_categories": {"email": 1, "iban": 1},
                "original_length": 65,
                "sanitized_length": 48,
                "reduction_bytes": 17,
                "sanitization_rate": 0.2615,
                "risk_level": "high",
                "high_risk_pii_found": True,
                "compliance_timestamp": "2026-01-04T12:00:00Z",
                "privacy_shield_version": "1.1.0"
            }
        }


@router.post("/privacy/metrics", response_model=PrivacyMetricsResponse)
@limiter.limit("50/minute")
async def get_privacy_metrics(request: Request, body: PrivacyMetricsRequest):
    """
    DPO-03: Get quantified PII metrics for compliance reporting.

    This endpoint provides technical proof of data minimization as required
    for High-Risk AI Systems in the Legal Ops context.

    **Use Cases:**
    - Compliance audits requiring PII reduction metrics
    - Data Protection Impact Assessments (DPIA)
    - EU AI Act Art. 10 (Data Governance) compliance
    - GDPR Art. 25 (Privacy by Design) documentation

    **Metrics Provided:**
    - Total PII instances detected
    - Breakdown by PII category
    - Data reduction metrics (bytes removed, sanitization rate)
    - Risk level assessment
    - Compliance timestamp for audit trail

    **Example Request:**
    ```json
    {
        "text": "Contact max@example.com, IBAN: DE89370400440532013000"
    }
    ```

    Returns:
        PrivacyMetricsResponse with quantified PII metrics

    Raises:
        HTTPException 422: Invalid request format
        HTTPException 429: Rate limit exceeded
    """
    from datetime import datetime, timezone

    # Get request ID for tracking
    request_id = get_request_id() or "unknown"

    # Get detailed metrics using the new method
    result = DataPrivacyShield.sanitize_with_metrics(body.text)

    # Determine risk level
    high_risk_categories = {
        "german_id", "passport", "sozialversicherung",
        "steuer_id", "credit_card", "iban"
    }
    high_risk_found = any(
        cat in high_risk_categories for cat in result.pii_categories.keys()
    )

    if result.total_pii_instances == 0:
        risk_level = "none"
    elif high_risk_found or result.total_pii_instances > 5:
        risk_level = "high"
    elif result.total_pii_instances > 2:
        risk_level = "medium"
    else:
        risk_level = "low"

    # Log for compliance
    logger.info(
        f"Privacy metrics calculated: request_id={request_id}, "
        f"pii_instances={result.total_pii_instances}, "
        f"risk_level={risk_level}, "
        f"sanitization_rate={result.sanitization_rate:.2%}"
    )

    # Log audit event
    client_ip = request.client.host if request.client else None
    await log_privacy_audit_event(
        request_id=request_id,
        text_length=result.original_length,
        pii_found=result.pii_found,
        detection_count=result.total_pii_instances,
        detection_types=list(result.pii_categories.keys()),
        ip_address=client_ip,
    )

    return PrivacyMetricsResponse(
        pii_found=result.pii_found,
        request_id=request_id,
        total_pii_instances=result.total_pii_instances,
        pii_categories=result.pii_categories,
        original_length=result.original_length,
        sanitized_length=result.sanitized_length,
        reduction_bytes=result.reduction_bytes,
        sanitization_rate=result.sanitization_rate,
        risk_level=risk_level,
        high_risk_pii_found=high_risk_found,
        compliance_timestamp=datetime.now(timezone.utc).isoformat(),
        privacy_shield_version="1.1.0",
    )
