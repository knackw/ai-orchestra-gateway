"""
TECH-001: Test Coverage Enhancement - Structured Logging Edge Cases

Comprehensive tests for structured logging including:
- Error categorization
- PII redaction
- Correlation ID tracking
- Prometheus metrics
- Edge cases
"""

import pytest
from unittest.mock import MagicMock, patch
import json

from app.core.structured_logging import (
    ErrorCategory,
    ErrorSeverity,
    ErrorContext,
    ErrorClassifier,
    ErrorMetrics,
    StructuredLogger,
    set_correlation_id,
    get_correlation_id,
    log_errors,
    correlation_id_var,
)


class TestErrorCategory:
    """Tests for ErrorCategory enum."""
    
    def test_all_categories_exist(self):
        """All expected categories should exist."""
        categories = [
            ErrorCategory.VALIDATION,
            ErrorCategory.AUTHENTICATION,
            ErrorCategory.AUTHORIZATION,
            ErrorCategory.RATE_LIMIT,
            ErrorCategory.PROVIDER,
            ErrorCategory.DATABASE,
            ErrorCategory.CACHE,
            ErrorCategory.NETWORK,
            ErrorCategory.TIMEOUT,
            ErrorCategory.SYSTEM,
            ErrorCategory.UNKNOWN,
        ]
        assert len(categories) == 11
    
    def test_category_values_are_strings(self):
        """Category values should be strings."""
        for cat in ErrorCategory:
            assert isinstance(cat.value, str)


class TestErrorSeverity:
    """Tests for ErrorSeverity enum."""
    
    def test_all_severities_exist(self):
        """All expected severities should exist."""
        severities = [
            ErrorSeverity.DEBUG,
            ErrorSeverity.INFO,
            ErrorSeverity.WARNING,
            ErrorSeverity.ERROR,
            ErrorSeverity.CRITICAL,
        ]
        assert len(severities) == 5


class TestErrorContext:
    """Tests for ErrorContext dataclass."""
    
    def test_default_values(self):
        """Context should have sensible defaults."""
        ctx = ErrorContext()
        
        assert ctx.error_id is not None
        assert ctx.category == ErrorCategory.UNKNOWN
        assert ctx.severity == ErrorSeverity.ERROR
        assert ctx.timestamp is not None
    
    def test_to_dict_excludes_none(self):
        """to_dict should exclude None values."""
        ctx = ErrorContext(
            error_type="ValueError",
            error_message="Test error"
        )
        
        result = ctx.to_dict()
        
        assert "error_type" in result
        assert "endpoint" not in result or result["endpoint"] is None
    
    def test_to_json_format(self):
        """to_json should return valid JSON."""
        ctx = ErrorContext(
            category=ErrorCategory.VALIDATION,
            error_type="ValueError",
            error_message="Invalid input"
        )
        
        json_str = ctx.to_json()
        parsed = json.loads(json_str)
        
        assert parsed["category"] == "validation"
        assert parsed["error_type"] == "ValueError"


class TestErrorClassifier:
    """Tests for ErrorClassifier."""
    
    def test_classify_value_error(self):
        """ValueError should be classified as VALIDATION."""
        error = ValueError("Invalid value")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.VALIDATION
    
    def test_classify_type_error(self):
        """TypeError should be classified as VALIDATION."""
        error = TypeError("Wrong type")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.VALIDATION
    
    def test_classify_permission_error(self):
        """PermissionError should be classified as AUTHORIZATION."""
        error = PermissionError("Access denied")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.AUTHORIZATION
    
    def test_classify_timeout_error(self):
        """TimeoutError should be classified as TIMEOUT."""
        error = TimeoutError("Operation timed out")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.TIMEOUT
    
    def test_classify_connection_error(self):
        """ConnectionError should be classified as NETWORK."""
        error = ConnectionError("Connection refused")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.NETWORK
    
    def test_classify_by_message_pattern(self):
        """Should classify based on message patterns."""
        error = Exception("authentication failed: invalid token")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.AUTHENTICATION
    
    def test_classify_rate_limit_by_message(self):
        """Rate limit errors should be detected by message."""
        error = Exception("Rate limit exceeded, too many requests")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.RATE_LIMIT
    
    def test_classify_provider_by_message(self):
        """Provider errors should be detected by message."""
        error = Exception("Anthropic API error: 500")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.PROVIDER
    
    def test_classify_database_by_message(self):
        """Database errors should be detected by message."""
        error = Exception("Database connection failed")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.DATABASE
    
    def test_classify_unknown_error(self):
        """Unknown errors should be classified as UNKNOWN."""
        error = Exception("Some random error")
        category = ErrorClassifier.classify(error)
        assert category == ErrorCategory.UNKNOWN
    
    def test_classify_with_context_hint(self):
        """Context hints should influence classification."""
        error = Exception("Error occurred")
        category = ErrorClassifier.classify(error, context={"provider": "anthropic"})
        assert category == ErrorCategory.PROVIDER
    
    def test_severity_mapping(self):
        """Severity should be determined by category."""
        assert ErrorClassifier.get_severity(ErrorCategory.VALIDATION) == ErrorSeverity.WARNING
        assert ErrorClassifier.get_severity(ErrorCategory.DATABASE) == ErrorSeverity.CRITICAL
        assert ErrorClassifier.get_severity(ErrorCategory.RATE_LIMIT) == ErrorSeverity.INFO


class TestErrorMetrics:
    """Tests for ErrorMetrics."""
    
    def test_initial_counters(self):
        """Counters should start at zero."""
        metrics = ErrorMetrics()
        result = metrics.get_metrics()
        
        assert result["counters"] == {}
        assert result["total_error_rate"] == 0
    
    def test_increment_by_category(self):
        """Should increment counters by category."""
        metrics = ErrorMetrics()
        metrics.increment(ErrorCategory.VALIDATION)
        metrics.increment(ErrorCategory.VALIDATION)
        metrics.increment(ErrorCategory.PROVIDER)
        
        result = metrics.get_metrics()
        
        assert 'errors_total{category="validation"}' in result["counters"]
        assert result["counters"]['errors_total{category="validation"}'] == 2
    
    def test_increment_with_endpoint(self):
        """Should track errors by endpoint."""
        metrics = ErrorMetrics()
        metrics.increment(
            ErrorCategory.VALIDATION,
            endpoint="/api/v1/generate"
        )
        
        result = metrics.get_metrics()
        
        assert any("endpoint" in key for key in result["counters"].keys())
    
    def test_increment_with_provider(self):
        """Should track errors by provider."""
        metrics = ErrorMetrics()
        metrics.increment(
            ErrorCategory.PROVIDER,
            provider="anthropic"
        )
        
        result = metrics.get_metrics()
        
        assert any("provider" in key for key in result["counters"].keys())
    
    def test_record_full_error(self):
        """Should record full error context."""
        metrics = ErrorMetrics()
        ctx = ErrorContext(
            category=ErrorCategory.VALIDATION,
            error_type="ValueError",
            error_message="Test error",
            endpoint="/api/v1/generate"
        )
        
        metrics.record_error(ctx)
        
        result = metrics.get_metrics()
        assert len(result["counters"]) > 0
    
    def test_error_rate_calculation(self):
        """Error rate should be calculated per minute."""
        metrics = ErrorMetrics()
        
        # Add some errors
        for _ in range(5):
            metrics.increment(ErrorCategory.VALIDATION)
        
        rate = metrics.get_error_rate(ErrorCategory.VALIDATION)
        assert rate == 5
    
    def test_prometheus_format(self):
        """Should generate valid Prometheus format."""
        metrics = ErrorMetrics()
        metrics.increment(ErrorCategory.VALIDATION)
        
        prometheus_output = metrics.get_prometheus_metrics()
        
        assert "# HELP" in prometheus_output
        assert "# TYPE" in prometheus_output
        assert "ai_gateway_" in prometheus_output


class TestStructuredLogger:
    """Tests for StructuredLogger."""
    
    @pytest.fixture
    def logger(self):
        """Create a test logger."""
        return StructuredLogger("test_logger")
    
    def test_pii_redaction(self, logger):
        """Should redact PII fields."""
        result = logger._sanitize_value("password", "secret123")
        assert result == "[REDACTED]"
        
        result = logger._sanitize_value("api_key", "sk-xxx")
        assert result == "[REDACTED]"
        
        result = logger._sanitize_value("email", "user@example.com")
        assert result == "[REDACTED]"
    
    def test_non_pii_not_redacted(self, logger):
        """Should not redact non-PII fields."""
        result = logger._sanitize_value("endpoint", "/api/v1/generate")
        assert result == "/api/v1/generate"
    
    def test_truncate_long_strings(self, logger):
        """Should truncate long strings."""
        long_string = "x" * 1000
        result = logger._sanitize_value("data", long_string)
        
        assert len(result) <= 520  # 500 + truncation message
        assert "truncated" in result
    
    def test_sanitize_dict_recursive(self, logger):
        """Should recursively sanitize dictionaries."""
        data = {
            "user": {
                "email": "user@example.com",
                "name": "John"
            },
            "request_id": "abc123"
        }
        
        result = logger._sanitize_dict(data)
        
        assert result["user"]["email"] == "[REDACTED]"
        assert result["user"]["name"] == "John"
        assert result["request_id"] == "abc123"
    
    def test_log_error_creates_context(self, logger):
        """log_error should create proper ErrorContext."""
        error = ValueError("Test error")
        
        with patch.object(logger._logger, 'warning'):
            ctx = logger.log_error(error)
        
        assert ctx.category == ErrorCategory.VALIDATION
        assert ctx.error_type == "ValueError"
        assert "Test error" in ctx.error_message
    
    def test_log_error_with_context(self, logger):
        """log_error should include provided context."""
        error = Exception("API error")
        
        with patch.object(logger._logger, 'error'):
            ctx = logger.log_error(error, context={
                "endpoint": "/api/v1/generate",
                "provider": "anthropic",
            })
        
        assert ctx.endpoint == "/api/v1/generate"
        assert ctx.provider == "anthropic"
    
    def test_log_error_includes_stack_trace(self, logger):
        """Should include stack trace when requested."""
        error = ValueError("Test")
        
        with patch.object(logger._logger, 'warning'):
            ctx = logger.log_error(error, include_trace=True)
        
        assert ctx.stack_trace is not None
    
    def test_log_event(self, logger):
        """log_event should log structured events."""
        with patch.object(logger._logger, 'info') as mock_log:
            logger.log_event(
                "cache_hit",
                "Cache hit for key abc",
                key="abc",
                tier="L1"
            )
            
            mock_log.assert_called_once()
            call_arg = mock_log.call_args[0][0]
            parsed = json.loads(call_arg)
            
            assert parsed["event_type"] == "cache_hit"
            assert parsed["key"] == "abc"


class TestCorrelationId:
    """Tests for correlation ID tracking."""
    
    def test_set_and_get_correlation_id(self):
        """Should be able to set and get correlation ID."""
        correlation_id_var.set(None)  # Reset
        
        cid = set_correlation_id("test-123")
        assert cid == "test-123"
        assert get_correlation_id() == "test-123"
    
    def test_auto_generate_correlation_id(self):
        """Should auto-generate if not provided."""
        correlation_id_var.set(None)  # Reset
        
        cid = set_correlation_id()
        assert cid is not None
        assert len(cid) == 36  # UUID format
    
    def test_correlation_id_in_error_context(self):
        """Correlation ID should be included in error context."""
        set_correlation_id("test-correlation-123")
        
        logger = StructuredLogger()
        error = ValueError("Test")
        
        with patch.object(logger._logger, 'warning'):
            ctx = logger.log_error(error)
        
        assert ctx.correlation_id == "test-correlation-123"


class TestLogErrorsDecorator:
    """Tests for @log_errors decorator."""
    
    @pytest.mark.asyncio
    async def test_async_function_success(self):
        """Should not interfere with successful async functions."""
        @log_errors(include_trace=False)
        async def success_func():
            return "success"
        
        result = await success_func()
        assert result == "success"
    
    @pytest.mark.asyncio
    async def test_async_function_error(self):
        """Should log and re-raise async function errors."""
        @log_errors(include_trace=False, reraise=True)
        async def error_func():
            raise ValueError("Test error")
        
        with pytest.raises(ValueError):
            await error_func()
    
    @pytest.mark.asyncio
    async def test_async_function_error_no_reraise(self):
        """Should log but not re-raise when reraise=False."""
        @log_errors(include_trace=False, reraise=False)
        async def error_func():
            raise ValueError("Test error")
        
        result = await error_func()
        assert result is None
    
    def test_sync_function_success(self):
        """Should not interfere with successful sync functions."""
        @log_errors(include_trace=False)
        def success_func():
            return "success"
        
        result = success_func()
        assert result == "success"
    
    def test_sync_function_error(self):
        """Should log and re-raise sync function errors."""
        @log_errors(include_trace=False, reraise=True)
        def error_func():
            raise ValueError("Test error")
        
        with pytest.raises(ValueError):
            error_func()
