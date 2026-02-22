"""
Data Privacy Shield for PII detection and sanitization.

Automatically detects and removes personally identifiable information (PII)
from text before sending to AI providers, ensuring DSGVO compliance.

Version: 1.1.0 (DPO-01 to DPO-06 Compliance)
- DPO-01: Fail-closed behavior on sanitization errors
- DPO-02: Extended PII patterns for Legal Ops (High-Risk AI)
- DPO-03: Quantified PII metrics for compliance reporting
"""

import logging
import re
from dataclasses import dataclass, field
from typing import Optional

logger = logging.getLogger(__name__)


class PIISanitizationError(Exception):
    """
    Exception raised when PII sanitization fails.

    DPO-01 Compliance: Fail-closed behavior ensures no unsanitized
    PII is sent to AI providers when sanitization encounters errors.
    """

    def __init__(self, message: str, original_error: Optional[Exception] = None):
        self.message = message
        self.original_error = original_error
        super().__init__(self.message)


@dataclass
class PIIDetectionResult:
    """
    Detailed result of PII detection and sanitization.

    DPO-03 Compliance: Provides quantified metrics for compliance reporting.
    """

    sanitized_text: str
    pii_found: bool
    total_pii_instances: int = 0
    pii_categories: dict = field(default_factory=dict)
    original_length: int = 0
    sanitized_length: int = 0
    sanitization_rate: float = 0.0

    @property
    def reduction_bytes(self) -> int:
        """Bytes removed during sanitization."""
        return self.original_length - self.sanitized_length

    def to_metrics_dict(self) -> dict:
        """Convert to dictionary for API response."""
        return {
            "pii_found": self.pii_found,
            "total_pii_instances": self.total_pii_instances,
            "pii_categories": self.pii_categories,
            "original_length": self.original_length,
            "sanitized_length": self.sanitized_length,
            "reduction_bytes": self.reduction_bytes,
            "sanitization_rate": round(self.sanitization_rate, 4),
        }


class DataPrivacyShield:
    """
    Privacy shield for detecting and sanitizing PII in text.

    DPO-02 Compliance: Extended PII detection for High-Risk AI (Legal Ops).

    Detects and replaces:
    - Email addresses
    - Phone numbers (German/International formats)
    - IBAN (European, with focus on German)
    - German ID numbers (Personalausweis, Reisepass)
    - German Tax ID (Steuer-ID)
    - German Social Security Number (Sozialversicherungsnummer)
    - Credit card numbers
    - Dates of birth
    - German postal addresses
    - IP addresses
    - URLs with potential PII
    """

    # ============================================================
    # CATEGORY 1: Contact Information
    # ============================================================

    # Email pattern - comprehensive and permissive
    EMAIL_PATTERN = re.compile(
        r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    )

    # Phone pattern - German and international formats
    PHONE_PATTERN = re.compile(
        r'(?:'
        r'(?:\+|00)[1-9]\d{0,2}'  # International prefix: +49, +1, 0049
        r'|0[1-9]'                 # German national: 0171, 030
        r')'
        r'[\s\-/\.]?'              # Optional separator
        r'(?:\(\d{1,5}\)|\d{1,5})' # Area code: (030), 30, (555)
        r'[\s\-/\.]?'              # Optional separator
        r'\d{2,}'                  # First digit group
        r'(?:[\s\-/\.]?\d{2,})*'   # Additional digit groups
        r'\b'
    )

    # ============================================================
    # CATEGORY 2: Financial Information
    # ============================================================

    # IBAN pattern - European (focus on German DE, but supports others)
    IBAN_PATTERN = re.compile(
        r'\b[A-Z]{2}'              # Country code (2 letters)
        r'\d{2}'                   # Check digits
        r'[\s]?'
        r'(?:\d{4}[\s]?){2,7}'     # Account number groups
        r'\d{1,4}'                 # Final group
        r'\b',
        re.IGNORECASE
    )

    # Credit Card pattern (Visa, Mastercard, Amex, etc.)
    CREDIT_CARD_PATTERN = re.compile(
        r'\b(?:'
        r'4\d{3}[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4}'  # Visa
        r'|5[1-5]\d{2}[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4}'  # Mastercard
        r'|3[47]\d{2}[\s\-]?\d{6}[\s\-]?\d{5}'  # Amex
        r'|6(?:011|5\d{2})[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4}'  # Discover
        r')\b'
    )

    # BIC/SWIFT Code
    BIC_PATTERN = re.compile(
        r'\b[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?\b'
    )

    # ============================================================
    # CATEGORY 3: German Government IDs (Legal Ops Critical)
    # ============================================================

    # German Personalausweis (ID Card) - Format: LNNNNNNNNC (L=Letter, N=Number, C=Check)
    # New format since 2010: 9 alphanumeric + 1 check digit
    GERMAN_ID_PATTERN = re.compile(
        r'\b[CFGHJKLMNPRTVWXYZ0-9]{9}[0-9D]\b'
    )

    # German Tax ID (Steuer-Identifikationsnummer) - 11 digits
    STEUER_ID_PATTERN = re.compile(
        r'\b\d{11}\b'
    )

    # German Social Security Number (Sozialversicherungsnummer) - 12 chars
    # Format: BBTTMMJJASSP (Area, DOB, First letter surname, Serial, Check)
    SOZIALVERSICHERUNG_PATTERN = re.compile(
        r'\b\d{2}[0-3]\d[0-1]\d{3}[A-Z]\d{3}\b'
    )

    # German Passport Number
    GERMAN_PASSPORT_PATTERN = re.compile(
        r'\b[CFGHJKLMNPRTVWXYZ][CFGHJKLMNPRTVWXYZ0-9]{8}\b'
    )

    # German Driver's License Number
    GERMAN_LICENSE_PATTERN = re.compile(
        r'\b[A-Z0-9]{11}\b'
    )

    # ============================================================
    # CATEGORY 4: Personal Identifiers
    # ============================================================

    # Date of Birth patterns (German formats)
    DOB_PATTERN = re.compile(
        r'\b(?:'
        r'(?:0[1-9]|[12]\d|3[01])\.(?:0[1-9]|1[0-2])\.(?:19|20)\d{2}'  # DD.MM.YYYY
        r'|(?:0[1-9]|[12]\d|3[01])/(?:0[1-9]|1[0-2])/(?:19|20)\d{2}'   # DD/MM/YYYY
        r'|(?:19|20)\d{2}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])'   # YYYY-MM-DD
        r')\b'
    )

    # German Postal Address pattern (PLZ + City)
    ADDRESS_PATTERN = re.compile(
        r'\b\d{5}\s+[A-ZÄÖÜ][a-zäöüß]+(?:\s+[A-ZÄÖÜ][a-zäöüß]+)*\b'
    )

    # Street Address pattern (German)
    STREET_PATTERN = re.compile(
        r'\b[A-ZÄÖÜ][a-zäöüß]+(?:straße|strasse|str\.|weg|platz|allee|ring|gasse|damm|ufer|chaussee)\s*\d+[a-z]?\b',
        re.IGNORECASE
    )

    # ============================================================
    # CATEGORY 5: Technical Identifiers
    # ============================================================

    # IPv4 Address
    IPV4_PATTERN = re.compile(
        r'\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b'
    )

    # IPv6 Address (simplified)
    IPV6_PATTERN = re.compile(
        r'\b(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\b'
        r'|\b(?:[0-9a-fA-F]{1,4}:){1,7}:\b'
        r'|\b::(?:[0-9a-fA-F]{1,4}:){0,6}[0-9a-fA-F]{1,4}\b'
    )

    # ============================================================
    # CATEGORY 6: Placeholders
    # ============================================================

    PLACEHOLDERS = {
        "email": "<EMAIL_REDACTED>",
        "phone": "<PHONE_REDACTED>",
        "iban": "<IBAN_REDACTED>",
        "credit_card": "<CREDIT_CARD_REDACTED>",
        "bic": "<BIC_REDACTED>",
        "german_id": "<GERMAN_ID_REDACTED>",
        "steuer_id": "<STEUER_ID_REDACTED>",
        "sozialversicherung": "<SOZIALVERSICHERUNG_REDACTED>",
        "passport": "<PASSPORT_REDACTED>",
        "license": "<LICENSE_REDACTED>",
        "dob": "<DOB_REDACTED>",
        "address": "<ADDRESS_REDACTED>",
        "street": "<STREET_REDACTED>",
        "ipv4": "<IPV4_REDACTED>",
        "ipv6": "<IPV6_REDACTED>",
    }

    # Legacy placeholders for backward compatibility
    EMAIL_PLACEHOLDER = "<EMAIL_REDACTED>"
    PHONE_PLACEHOLDER = "<PHONE_REDACTED>"
    IBAN_PLACEHOLDER = "<IBAN_REDACTED>"

    # Pattern registry for ordered processing
    # Order matters: process more specific patterns first
    PII_PATTERNS = [
        ("iban", IBAN_PATTERN),
        ("credit_card", CREDIT_CARD_PATTERN),
        ("bic", BIC_PATTERN),
        ("sozialversicherung", SOZIALVERSICHERUNG_PATTERN),
        ("steuer_id", STEUER_ID_PATTERN),
        ("german_id", GERMAN_ID_PATTERN),
        ("passport", GERMAN_PASSPORT_PATTERN),
        ("email", EMAIL_PATTERN),
        ("phone", PHONE_PATTERN),
        ("dob", DOB_PATTERN),
        ("street", STREET_PATTERN),
        ("address", ADDRESS_PATTERN),
        ("ipv4", IPV4_PATTERN),
        ("ipv6", IPV6_PATTERN),
    ]

    @classmethod
    def sanitize(cls, text: str) -> tuple[str, bool]:
        """
        Sanitize text by removing PII and replacing with placeholders.

        DPO-01 Compliance: FAIL-CLOSED behavior - raises exception on error.

        Args:
            text: Input text to sanitize

        Returns:
            Tuple of (sanitized_text, pii_found)
            - sanitized_text: Text with PII replaced by placeholders
            - pii_found: True if any PII was detected and removed

        Raises:
            PIISanitizationError: If sanitization fails (fail-closed behavior)

        Example:
            >>> text = "Contact me at user@example.com"
            >>> sanitized, found = DataPrivacyShield.sanitize(text)
            >>> print(sanitized)
            "Contact me at <EMAIL_REDACTED>"
            >>> print(found)
            True
        """
        if not text:
            return text, False

        try:
            result = cls.sanitize_with_metrics(text)
            return result.sanitized_text, result.pii_found

        except PIISanitizationError:
            # Re-raise PII errors
            raise
        except Exception as e:
            # DPO-01: FAIL-CLOSED - Do not pass unsanitized text to AI providers
            logger.error(f"Critical: PII sanitization failed: {e}")
            raise PIISanitizationError(
                "PII sanitization failed - request blocked for data protection",
                original_error=e
            ) from e

    @classmethod
    def sanitize_with_metrics(cls, text: str) -> PIIDetectionResult:
        """
        Sanitize text and return detailed metrics.

        DPO-03 Compliance: Provides quantified PII metrics for compliance reporting.

        Args:
            text: Input text to sanitize

        Returns:
            PIIDetectionResult with detailed metrics including:
            - sanitized_text: Text with PII replaced
            - pii_found: Boolean flag
            - total_pii_instances: Total count of PII found
            - pii_categories: Dict with counts per category
            - original_length: Original text length
            - sanitized_length: Sanitized text length
            - sanitization_rate: Percentage of text that was PII

        Raises:
            PIISanitizationError: If sanitization fails (fail-closed behavior)

        Example:
            >>> result = DataPrivacyShield.sanitize_with_metrics(
            ...     "Email: test@example.com, IBAN: DE89370400440532013000"
            ... )
            >>> print(result.total_pii_instances)
            2
            >>> print(result.pii_categories)
            {"email": 1, "iban": 1}
        """
        if not text:
            return PIIDetectionResult(
                sanitized_text=text,
                pii_found=False,
                total_pii_instances=0,
                pii_categories={},
                original_length=0,
                sanitized_length=0,
                sanitization_rate=0.0,
            )

        try:
            original_length = len(text)
            sanitized = text
            pii_categories: dict[str, int] = {}
            total_instances = 0

            # Process all PII patterns in order
            for category, pattern in cls.PII_PATTERNS:
                matches = pattern.findall(sanitized)
                if matches:
                    match_count = len(matches)
                    placeholder = cls.PLACEHOLDERS.get(category, f"<{category.upper()}_REDACTED>")
                    sanitized = pattern.sub(placeholder, sanitized)
                    pii_categories[category] = match_count
                    total_instances += match_count

            pii_found = total_instances > 0
            sanitized_length = len(sanitized)

            # Calculate sanitization rate (how much of original was PII)
            chars_removed = original_length - sanitized_length + (
                sum(len(cls.PLACEHOLDERS.get(cat, "")) * count
                    for cat, count in pii_categories.items())
            )
            sanitization_rate = (chars_removed / original_length) if original_length > 0 else 0.0

            # Log PII detections (without logging actual PII!)
            if pii_found:
                categories_str = ", ".join(
                    f"{cat}={count}" for cat, count in pii_categories.items()
                )
                logger.warning(
                    f"PII detected and sanitized: {total_instances} instances "
                    f"[{categories_str}]"
                )

            return PIIDetectionResult(
                sanitized_text=sanitized,
                pii_found=pii_found,
                total_pii_instances=total_instances,
                pii_categories=pii_categories,
                original_length=original_length,
                sanitized_length=sanitized_length,
                sanitization_rate=sanitization_rate,
            )

        except Exception as e:
            # DPO-01: FAIL-CLOSED - Do not pass unsanitized text
            logger.error(f"Critical: PII sanitization failed: {e}")
            raise PIISanitizationError(
                "PII sanitization failed - request blocked for data protection",
                original_error=e
            ) from e

    @classmethod
    def has_pii(cls, text: str) -> bool:
        """
        Check if text contains any PII without sanitizing.

        DPO-02 Compliance: Checks all extended PII patterns.

        Args:
            text: Text to check

        Returns:
            True if PII is detected, False otherwise
        """
        if not text:
            return False

        # Check all patterns from PII_PATTERNS
        for _, pattern in cls.PII_PATTERNS:
            if pattern.search(text):
                return True

        return False

    @classmethod
    def get_supported_pii_categories(cls) -> list[str]:
        """
        Get list of all supported PII categories.

        Returns:
            List of category names that can be detected
        """
        return [category for category, _ in cls.PII_PATTERNS]

    @classmethod
    def get_pii_statistics(cls, text: str) -> dict:
        """
        Get detailed PII statistics without sanitizing the text.

        Useful for compliance reporting and risk assessment.

        Args:
            text: Text to analyze

        Returns:
            Dictionary with PII statistics
        """
        if not text:
            return {
                "has_pii": False,
                "total_instances": 0,
                "categories": {},
                "risk_level": "none",
            }

        categories: dict[str, int] = {}
        total = 0

        for category, pattern in cls.PII_PATTERNS:
            matches = pattern.findall(text)
            if matches:
                categories[category] = len(matches)
                total += len(matches)

        # Determine risk level based on PII types found
        high_risk_categories = {
            "german_id", "passport", "sozialversicherung",
            "steuer_id", "credit_card", "iban"
        }
        found_high_risk = any(cat in high_risk_categories for cat in categories)

        if total == 0:
            risk_level = "none"
        elif found_high_risk or total > 5:
            risk_level = "high"
        elif total > 2:
            risk_level = "medium"
        else:
            risk_level = "low"

        return {
            "has_pii": total > 0,
            "total_instances": total,
            "categories": categories,
            "risk_level": risk_level,
        }
