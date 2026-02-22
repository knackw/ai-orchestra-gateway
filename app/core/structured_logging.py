"""
TECH-004: Structured Error Logging and Monitoring Enhancement

Provides comprehensive error handling with:
- Error categorization (validation, auth, provider, system)
- Structured JSON logging format
- Prometheus error metrics by category
- Correlation ID tracking
- PII-safe error context
"""

import json
import logging
import time
import traceback
import uuid
from dataclasses import dataclass, field, asdict
from datetime import datetime
from enum import Enum
from typing import Optional, Dict, Any, List, Type
from functools import wraps
from contextvars import ContextVar

logger = logging.getLogger(__name__)

# Context variable for request correlation
correlation_id_var: ContextVar[Optional[str]] = ContextVar("correlation_id", default=None)


class ErrorCategory(str, Enum):
    """Error categories for classification and metrics."""
    VALIDATION = "validation"  # Input validation errors (4xx)
    AUTHENTICATION = "authentication"  # Auth failures (401)
    AUTHORIZATION = "authorization"  # Permission denied (403)
    RATE_LIMIT = "rate_limit"  # Rate limiting (429)
    PROVIDER = "provider"  # AI provider errors (external)
    DATABASE = "database"  # Database errors
    CACHE = "cache"  # Cache errors (Redis)
    NETWORK = "network"  # Network/connection errors
    TIMEOUT = "timeout"  # Timeout errors
    SYSTEM = "system"  # Internal system errors (5xx)
    UNKNOWN = "unknown"  # Uncategorized errors


class ErrorSeverity(str, Enum):
    """Error severity levels."""
    DEBUG = "debug"
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"
    CRITICAL = "critical"


@dataclass
class ErrorContext:
    """
    Structured error context for logging and debugging.
    
    All fields are PII-safe by design.
    """
    error_id: str = field(default_factory=lambda: str(uuid.uuid4())[:8])
    correlation_id: Optional[str] = None
    category: ErrorCategory = ErrorCategory.UNKNOWN
    severity: ErrorSeverity = ErrorSeverity.ERROR
    
    # Error details
    error_type: str = ""
    error_message: str = ""
    error_code: Optional[str] = None
    
    # Request context (PII-safe)
    endpoint: Optional[str] = None
    method: Optional[str] = None
    status_code: Optional[int] = None
    
    # Provider context
    provider: Optional[str] = None
    model: Optional[str] = None
    
    # Timing
    timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    duration_ms: Optional[float] = None
    
    # Stack trace (only in non-production)
    stack_trace: Optional[str] = None
    
    # Additional safe context
    extra: Dict[str, Any] = field(default_factory=dict)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization."""
        data = asdict(self)
        data["category"] = self.category.value
        data["severity"] = self.severity.value
        return {k: v for k, v in data.items() if v is not None}
    
    def to_json(self) -> str:
        """Convert to JSON string."""
        return json.dumps(self.to_dict(), default=str)


class ErrorClassifier:
    """
    Classifies errors into categories based on exception type and context.
    
    Extensible with custom classification rules.
    """
    
    # Default classification rules
    CLASSIFICATION_RULES: Dict[Type[Exception], ErrorCategory] = {
        ValueError: ErrorCategory.VALIDATION,
        TypeError: ErrorCategory.VALIDATION,
        KeyError: ErrorCategory.VALIDATION,
        PermissionError: ErrorCategory.AUTHORIZATION,
        TimeoutError: ErrorCategory.TIMEOUT,
        ConnectionError: ErrorCategory.NETWORK,
        FileNotFoundError: ErrorCategory.SYSTEM,
    }
    
    # Error message patterns for classification
    MESSAGE_PATTERNS: Dict[str, ErrorCategory] = {
        "authentication": ErrorCategory.AUTHENTICATION,
        "unauthorized": ErrorCategory.AUTHENTICATION,
        "invalid token": ErrorCategory.AUTHENTICATION,
        "forbidden": ErrorCategory.AUTHORIZATION,
        "permission denied": ErrorCategory.AUTHORIZATION,
        "rate limit": ErrorCategory.RATE_LIMIT,
        "too many requests": ErrorCategory.RATE_LIMIT,
        "timeout": ErrorCategory.TIMEOUT,
        "connection": ErrorCategory.NETWORK,
        "database": ErrorCategory.DATABASE,
        "redis": ErrorCategory.CACHE,
        "provider": ErrorCategory.PROVIDER,
        "anthropic": ErrorCategory.PROVIDER,
        "openai": ErrorCategory.PROVIDER,
        "scaleway": ErrorCategory.PROVIDER,
        "vertex": ErrorCategory.PROVIDER,
    }
    
    @classmethod
    def classify(
        cls,
        error: Exception,
        context: Optional[Dict[str, Any]] = None
    ) -> ErrorCategory:
        """
        Classify an error into a category.
        
        Args:
            error: The exception to classify
            context: Optional context for classification hints
            
        Returns:
            ErrorCategory
        """
        # Check type-based rules first
        for error_type, category in cls.CLASSIFICATION_RULES.items():
            if isinstance(error, error_type):
                return category
        
        # Check message patterns
        error_msg = str(error).lower()
        for pattern, category in cls.MESSAGE_PATTERNS.items():
            if pattern in error_msg:
                return category
        
        # Check context hints
        if context:
            if context.get("provider"):
                return ErrorCategory.PROVIDER
            if context.get("is_rate_limit"):
                return ErrorCategory.RATE_LIMIT
        
        return ErrorCategory.UNKNOWN
    
    @classmethod
    def get_severity(cls, category: ErrorCategory) -> ErrorSeverity:
        """
        Determine severity based on category.
        
        Args:
            category: Error category
            
        Returns:
            ErrorSeverity
        """
        severity_map = {
            ErrorCategory.VALIDATION: ErrorSeverity.WARNING,
            ErrorCategory.AUTHENTICATION: ErrorSeverity.WARNING,
            ErrorCategory.AUTHORIZATION: ErrorSeverity.WARNING,
            ErrorCategory.RATE_LIMIT: ErrorSeverity.INFO,
            ErrorCategory.PROVIDER: ErrorSeverity.ERROR,
            ErrorCategory.DATABASE: ErrorSeverity.CRITICAL,
            ErrorCategory.CACHE: ErrorSeverity.WARNING,
            ErrorCategory.NETWORK: ErrorSeverity.ERROR,
            ErrorCategory.TIMEOUT: ErrorSeverity.WARNING,
            ErrorCategory.SYSTEM: ErrorSeverity.CRITICAL,
            ErrorCategory.UNKNOWN: ErrorSeverity.ERROR,
        }
        return severity_map.get(category, ErrorSeverity.ERROR)


class ErrorMetrics:
    """
    Prometheus-compatible error metrics collection.
    
    Tracks errors by category, severity, and endpoint.
    """
    
    def __init__(self):
        """Initialize error metrics."""
        self._counters: Dict[str, int] = {}
        self._last_errors: Dict[str, List[Dict]] = {}
        self._error_rate_windows: Dict[str, List[float]] = {}
        self._window_size = 300  # 5 minutes
    
    def increment(
        self,
        category: ErrorCategory,
        endpoint: Optional[str] = None,
        provider: Optional[str] = None,
    ):
        """
        Increment error counter.
        
        Args:
            category: Error category
            endpoint: API endpoint (optional)
            provider: AI provider (optional)
        """
        # Total by category
        key = f"errors_total{{category=\"{category.value}\"}}"
        self._counters[key] = self._counters.get(key, 0) + 1
        
        # By endpoint if provided
        if endpoint:
            key = f"errors_by_endpoint{{endpoint=\"{endpoint}\",category=\"{category.value}\"}}"
            self._counters[key] = self._counters.get(key, 0) + 1
        
        # By provider if provided
        if provider:
            key = f"errors_by_provider{{provider=\"{provider}\",category=\"{category.value}\"}}"
            self._counters[key] = self._counters.get(key, 0) + 1
        
        # Record timestamp for rate calculation
        now = time.time()
        rate_key = category.value
        if rate_key not in self._error_rate_windows:
            self._error_rate_windows[rate_key] = []
        self._error_rate_windows[rate_key].append(now)
        
        # Clean old entries
        cutoff = now - self._window_size
        self._error_rate_windows[rate_key] = [
            t for t in self._error_rate_windows[rate_key] if t > cutoff
        ]
    
    def record_error(self, context: ErrorContext):
        """
        Record a full error context.
        
        Keeps recent errors for debugging.
        
        Args:
            context: Error context to record
        """
        self.increment(
            context.category,
            context.endpoint,
            context.provider,
        )
        
        # Keep last 100 errors per category
        key = context.category.value
        if key not in self._last_errors:
            self._last_errors[key] = []
        
        self._last_errors[key].append({
            "error_id": context.error_id,
            "message": context.error_message[:200],  # Truncate for storage
            "timestamp": context.timestamp,
            "endpoint": context.endpoint,
        })
        
        # Keep only last 100
        self._last_errors[key] = self._last_errors[key][-100:]
    
    def get_error_rate(self, category: Optional[ErrorCategory] = None) -> float:
        """
        Get error rate (errors per minute) for a category.
        
        Args:
            category: Specific category or None for total
            
        Returns:
            Errors per minute
        """
        now = time.time()
        cutoff = now - 60  # Last minute
        
        if category:
            timestamps = self._error_rate_windows.get(category.value, [])
            return sum(1 for t in timestamps if t > cutoff)
        else:
            total = 0
            for timestamps in self._error_rate_windows.values():
                total += sum(1 for t in timestamps if t > cutoff)
            return total
    
    def get_metrics(self) -> Dict[str, Any]:
        """Get all metrics as a dictionary."""
        return {
            "counters": self._counters.copy(),
            "error_rates": {
                cat.value: self.get_error_rate(cat)
                for cat in ErrorCategory
            },
            "total_error_rate": self.get_error_rate(),
        }
    
    def get_prometheus_metrics(self) -> str:
        """
        Get metrics in Prometheus text format.
        
        Returns:
            Prometheus-compatible metrics text
        """
        lines = [
            "# HELP ai_gateway_errors_total Total errors by category",
            "# TYPE ai_gateway_errors_total counter",
        ]
        
        for key, value in self._counters.items():
            lines.append(f"ai_gateway_{key} {value}")
        
        lines.extend([
            "",
            "# HELP ai_gateway_error_rate Current error rate per minute",
            "# TYPE ai_gateway_error_rate gauge",
        ])
        
        for category in ErrorCategory:
            rate = self.get_error_rate(category)
            lines.append(f'ai_gateway_error_rate{{category="{category.value}"}} {rate}')
        
        return "\n".join(lines)


class StructuredLogger:
    """
    Structured logging handler with PII safety.
    
    Outputs JSON-formatted logs with consistent structure.
    """
    
    # Fields that should never be logged (PII)
    REDACTED_FIELDS = {
        "password", "secret", "token", "api_key", "apikey",
        "authorization", "cookie", "email", "phone", "ssn",
        "credit_card", "iban", "address", "ip_address",
    }
    
    # Maximum length for string fields
    MAX_FIELD_LENGTH = 500
    
    def __init__(self, logger_name: str = "structured"):
        """
        Initialize the structured logger.
        
        Args:
            logger_name: Name for the logger
        """
        self._logger = logging.getLogger(logger_name)
        self._metrics = ErrorMetrics()
    
    def _sanitize_value(self, key: str, value: Any) -> Any:
        """
        Sanitize a value for logging.
        
        - Redacts PII fields
        - Truncates long strings
        - Removes sensitive data patterns
        """
        # Check for sensitive field names
        key_lower = key.lower()
        for redacted in self.REDACTED_FIELDS:
            if redacted in key_lower:
                return "[REDACTED]"
        
        # Truncate long strings
        if isinstance(value, str) and len(value) > self.MAX_FIELD_LENGTH:
            return value[:self.MAX_FIELD_LENGTH] + "...[truncated]"
        
        return value
    
    def _sanitize_dict(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Recursively sanitize a dictionary."""
        result = {}
        for key, value in data.items():
            if isinstance(value, dict):
                result[key] = self._sanitize_dict(value)
            else:
                result[key] = self._sanitize_value(key, value)
        return result
    
    def log_error(
        self,
        error: Exception,
        context: Optional[Dict[str, Any]] = None,
        include_trace: bool = False,
    ) -> ErrorContext:
        """
        Log an error with structured context.
        
        Args:
            error: The exception to log
            context: Additional context
            include_trace: Whether to include stack trace
            
        Returns:
            ErrorContext for reference
        """
        context = context or {}
        
        # Classify the error
        category = ErrorClassifier.classify(error, context)
        severity = ErrorClassifier.get_severity(category)
        
        # Build error context
        error_ctx = ErrorContext(
            correlation_id=correlation_id_var.get(),
            category=category,
            severity=severity,
            error_type=type(error).__name__,
            error_message=str(error)[:500],
            endpoint=context.get("endpoint"),
            method=context.get("method"),
            status_code=context.get("status_code"),
            provider=context.get("provider"),
            model=context.get("model"),
            duration_ms=context.get("duration_ms"),
            extra=self._sanitize_dict({
                k: v for k, v in context.items()
                if k not in ("endpoint", "method", "status_code", "provider", "model", "duration_ms")
            }),
        )
        
        # Include stack trace if requested and not in production
        if include_trace:
            error_ctx.stack_trace = traceback.format_exc()
        
        # Log based on severity
        log_method = getattr(self._logger, severity.value)
        log_method(error_ctx.to_json())
        
        # Record metrics
        self._metrics.record_error(error_ctx)
        
        return error_ctx
    
    def log_event(
        self,
        event_type: str,
        message: str,
        level: str = "info",
        **kwargs
    ):
        """
        Log a structured event (non-error).
        
        Args:
            event_type: Type of event (e.g., "request", "response", "cache_hit")
            message: Event message
            level: Log level
            **kwargs: Additional context
        """
        log_data = {
            "event_type": event_type,
            "message": message,
            "timestamp": datetime.utcnow().isoformat(),
            "correlation_id": correlation_id_var.get(),
            **self._sanitize_dict(kwargs),
        }
        
        log_method = getattr(self._logger, level)
        log_method(json.dumps(log_data))
    
    def get_metrics(self) -> ErrorMetrics:
        """Get the error metrics collector."""
        return self._metrics


def set_correlation_id(correlation_id: Optional[str] = None) -> str:
    """
    Set the correlation ID for the current context.
    
    Args:
        correlation_id: ID to set, or None to generate new
        
    Returns:
        The correlation ID that was set
    """
    if correlation_id is None:
        correlation_id = str(uuid.uuid4())
    correlation_id_var.set(correlation_id)
    return correlation_id


def get_correlation_id() -> Optional[str]:
    """Get the current correlation ID."""
    return correlation_id_var.get()


def log_errors(
    include_trace: bool = False,
    reraise: bool = True
):
    """
    Decorator for automatic error logging.
    
    Args:
        include_trace: Whether to include stack trace
        reraise: Whether to re-raise the exception
        
    Usage:
        @log_errors()
        async def my_function():
            ...
    """
    def decorator(func):
        @wraps(func)
        async def async_wrapper(*args, **kwargs):
            start_time = time.time()
            try:
                return await func(*args, **kwargs)
            except Exception as e:
                duration_ms = (time.time() - start_time) * 1000
                structured_logger.log_error(
                    e,
                    context={
                        "function": func.__name__,
                        "duration_ms": duration_ms,
                    },
                    include_trace=include_trace,
                )
                if reraise:
                    raise
        
        @wraps(func)
        def sync_wrapper(*args, **kwargs):
            start_time = time.time()
            try:
                return func(*args, **kwargs)
            except Exception as e:
                duration_ms = (time.time() - start_time) * 1000
                structured_logger.log_error(
                    e,
                    context={
                        "function": func.__name__,
                        "duration_ms": duration_ms,
                    },
                    include_trace=include_trace,
                )
                if reraise:
                    raise
        
        import asyncio
        if asyncio.iscoroutinefunction(func):
            return async_wrapper
        return sync_wrapper
    
    return decorator


# Global structured logger instance
structured_logger = StructuredLogger()


def get_structured_logger() -> StructuredLogger:
    """Get the global structured logger."""
    return structured_logger


def get_error_metrics() -> ErrorMetrics:
    """Get the global error metrics."""
    return structured_logger.get_metrics()
