-- Migration: 021_performance_optimization.sql
-- Description: Database performance optimization for PERF-003
-- Created: 2026-01-05

-- ============================================================================
-- PERFORMANCE INDEXES
-- ============================================================================

-- 1. Composite index for usage_logs queries (tenant + time range)
CREATE INDEX IF NOT EXISTS idx_usage_logs_license_created 
    ON usage_logs(license_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_usage_logs_tenant_time 
    ON usage_logs(tenant_id, created_at DESC) 
    WHERE tenant_id IS NOT NULL;

-- 2. Index for API key lookups (most common query pattern)
CREATE INDEX IF NOT EXISTS idx_licenses_key_active 
    ON licenses(license_key) 
    WHERE is_active = true;

-- 3. Index for tenant app lookups
CREATE INDEX IF NOT EXISTS idx_apps_tenant_active 
    ON apps(tenant_id, is_active) 
    WHERE is_active = true;

-- 4. Index for audit log queries
CREATE INDEX IF NOT EXISTS idx_security_audit_events_user_time 
    ON security_audit_events(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_security_audit_events_category 
    ON security_audit_events(event_category, created_at DESC);

-- 5. Index for model pricing queries (by provider)
CREATE INDEX IF NOT EXISTS idx_model_pricing_provider_active 
    ON model_pricing(provider, is_active) 
    WHERE is_active = true;

-- ============================================================================
-- MATERIALIZED VIEWS FOR ANALYTICS AGGREGATIONS
-- ============================================================================

-- Daily usage aggregation per tenant (for dashboard)
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_daily_usage_by_tenant AS
SELECT 
    tenant_id,
    DATE(created_at) AS usage_date,
    COUNT(*) AS request_count,
    SUM(tokens_used) AS total_tokens,
    SUM(credits_deducted) AS total_credits,
    AVG(tokens_used) AS avg_tokens_per_request,
    MIN(created_at) AS first_request,
    MAX(created_at) AS last_request
FROM usage_logs
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY tenant_id, DATE(created_at);

-- Create unique index for concurrent refresh
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_daily_usage_tenant_date 
    ON mv_daily_usage_by_tenant(tenant_id, usage_date);

-- Hourly usage for real-time monitoring
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_hourly_usage AS
SELECT 
    DATE_TRUNC('hour', created_at) AS usage_hour,
    COUNT(*) AS request_count,
    SUM(tokens_used) AS total_tokens,
    COUNT(DISTINCT license_id) AS active_licenses
FROM usage_logs
WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY DATE_TRUNC('hour', created_at);

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_hourly_usage_hour 
    ON mv_hourly_usage(usage_hour);

-- Provider usage statistics (for failover analysis)
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_provider_stats AS
SELECT 
    provider,
    model,
    DATE(created_at) AS usage_date,
    COUNT(*) AS request_count,
    SUM(tokens_used) AS total_tokens,
    AVG(EXTRACT(EPOCH FROM (updated_at - created_at))) AS avg_response_time_seconds
FROM usage_logs
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
  AND provider IS NOT NULL
GROUP BY provider, model, DATE(created_at);

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_provider_stats 
    ON mv_provider_stats(provider, model, usage_date);

-- ============================================================================
-- REFRESH FUNCTION FOR MATERIALIZED VIEWS
-- ============================================================================

CREATE OR REPLACE FUNCTION refresh_analytics_views()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Refresh all analytics materialized views concurrently
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_usage_by_tenant;
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_hourly_usage;
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_provider_stats;
    
    -- Log the refresh
    INSERT INTO security_audit_events (
        event_type,
        event_category,
        severity,
        metadata
    ) VALUES (
        'SYSTEM_MAINTENANCE',
        'admin',
        'info',
        jsonb_build_object(
            'action', 'refresh_analytics_views',
            'refreshed_at', NOW()
        )
    );
END;
$$;

-- ============================================================================
-- QUERY PERFORMANCE HELPER FUNCTIONS
-- ============================================================================

-- Get tenant usage summary (optimized)
CREATE OR REPLACE FUNCTION get_tenant_usage_summary(
    p_tenant_id UUID,
    p_days INTEGER DEFAULT 30
)
RETURNS TABLE(
    usage_date DATE,
    request_count BIGINT,
    total_tokens BIGINT,
    total_credits NUMERIC
)
LANGUAGE sql
STABLE
AS $$
    SELECT 
        usage_date,
        request_count,
        total_tokens,
        total_credits
    FROM mv_daily_usage_by_tenant
    WHERE tenant_id = p_tenant_id
      AND usage_date >= CURRENT_DATE - (p_days || ' days')::INTERVAL
    ORDER BY usage_date DESC;
$$;

-- Get top tenants by usage (for admin dashboard)
CREATE OR REPLACE FUNCTION get_top_tenants_by_usage(
    p_limit INTEGER DEFAULT 10,
    p_days INTEGER DEFAULT 30
)
RETURNS TABLE(
    tenant_id UUID,
    tenant_name TEXT,
    total_requests BIGINT,
    total_tokens BIGINT,
    total_credits NUMERIC
)
LANGUAGE sql
STABLE
AS $$
    SELECT 
        mv.tenant_id,
        t.name AS tenant_name,
        SUM(mv.request_count)::BIGINT AS total_requests,
        SUM(mv.total_tokens)::BIGINT AS total_tokens,
        SUM(mv.total_credits) AS total_credits
    FROM mv_daily_usage_by_tenant mv
    JOIN tenants t ON t.id = mv.tenant_id
    WHERE mv.usage_date >= CURRENT_DATE - (p_days || ' days')::INTERVAL
    GROUP BY mv.tenant_id, t.name
    ORDER BY total_requests DESC
    LIMIT p_limit;
$$;

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON INDEX idx_usage_logs_license_created IS 
    'PERF-003: Optimizes license-based usage queries with time ordering';

COMMENT ON INDEX idx_licenses_key_active IS 
    'PERF-003: Optimizes API key validation - most frequent query';

COMMENT ON MATERIALIZED VIEW mv_daily_usage_by_tenant IS 
    'PERF-003: Pre-aggregated daily usage for fast dashboard loading';

COMMENT ON MATERIALIZED VIEW mv_hourly_usage IS 
    'PERF-003: Hourly aggregation for real-time monitoring';

COMMENT ON FUNCTION refresh_analytics_views() IS 
    'PERF-003: Call via cron job (recommended: every 15 minutes)';
