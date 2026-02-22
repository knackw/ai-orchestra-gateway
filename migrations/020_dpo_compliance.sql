-- Migration: DPO Compliance - Prompt Archiving & Provider Whitelisting
-- Implements EU AI Act Art. 14 (Human Oversight) requirements
-- Version: DB-020
-- Date: 2026-01-04

-- ============================================================================
-- DPO-05: Opt-in Prompt Archiving for Human Review
-- ============================================================================

-- Table for archived prompts/responses for human oversight review
CREATE TABLE IF NOT EXISTS prompt_archive (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    license_id UUID REFERENCES licenses(id) ON DELETE SET NULL,

    -- Request metadata
    generation_id VARCHAR(100) NOT NULL UNIQUE,
    request_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Content (encrypted at rest by Supabase)
    prompt_hash VARCHAR(64) NOT NULL,  -- SHA-256 hash for deduplication
    prompt_text TEXT,  -- Only stored if opt-in enabled
    response_text TEXT,  -- Only stored if opt-in enabled

    -- AI Provider info
    provider VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    tokens_used INTEGER NOT NULL,

    -- PII Detection metadata (no actual PII stored)
    pii_detected BOOLEAN DEFAULT false,
    pii_categories JSONB DEFAULT '[]'::jsonb,
    pii_count INTEGER DEFAULT 0,
    sanitization_rate DECIMAL(5,4) DEFAULT 0,

    -- Risk assessment
    risk_level VARCHAR(20) DEFAULT 'none' CHECK (risk_level IN ('none', 'low', 'medium', 'high')),

    -- Human oversight fields
    review_status VARCHAR(20) DEFAULT 'pending'
        CHECK (review_status IN ('pending', 'reviewed', 'flagged', 'corrected', 'archived')),
    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    review_notes TEXT,

    -- Retention
    retention_days INTEGER DEFAULT 90,
    expires_at TIMESTAMPTZ,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for prompt_archive
CREATE INDEX idx_prompt_archive_tenant ON prompt_archive(tenant_id);
CREATE INDEX idx_prompt_archive_generation_id ON prompt_archive(generation_id);
CREATE INDEX idx_prompt_archive_status ON prompt_archive(review_status);
CREATE INDEX idx_prompt_archive_risk ON prompt_archive(risk_level);
CREATE INDEX idx_prompt_archive_timestamp ON prompt_archive(request_timestamp DESC);
CREATE INDEX idx_prompt_archive_expires ON prompt_archive(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX idx_prompt_archive_pii ON prompt_archive(pii_detected) WHERE pii_detected = true;

-- RLS for prompt_archive
ALTER TABLE prompt_archive ENABLE ROW LEVEL SECURITY;

CREATE POLICY prompt_archive_tenant_isolation ON prompt_archive
    FOR ALL
    USING (
        tenant_id = current_setting('app.current_tenant_id', true)::uuid
        OR current_setting('app.bypass_rls', true) = 'true'
    );

CREATE POLICY prompt_archive_service_role ON prompt_archive
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Trigger for updated_at
CREATE TRIGGER update_prompt_archive_updated_at
    BEFORE UPDATE ON prompt_archive
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- DPO-05: Tenant Archiving Settings
-- ============================================================================

CREATE TABLE IF NOT EXISTS tenant_archive_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL UNIQUE REFERENCES tenants(id) ON DELETE CASCADE,

    -- Opt-in settings
    archiving_enabled BOOLEAN DEFAULT false,
    archive_prompts BOOLEAN DEFAULT false,  -- Store actual prompt text
    archive_responses BOOLEAN DEFAULT false,  -- Store actual response text

    -- What to archive
    archive_high_risk_only BOOLEAN DEFAULT true,  -- Only archive high-risk requests
    archive_pii_detected_only BOOLEAN DEFAULT false,  -- Only archive when PII detected

    -- Retention policy
    default_retention_days INTEGER DEFAULT 90 CHECK (default_retention_days >= 1 AND default_retention_days <= 365),

    -- Auto-review settings
    auto_flag_high_risk BOOLEAN DEFAULT true,
    auto_flag_pii_detected BOOLEAN DEFAULT true,

    -- Notification settings
    notify_on_high_risk BOOLEAN DEFAULT false,
    notification_email VARCHAR(255),

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for tenant_archive_settings
ALTER TABLE tenant_archive_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_archive_settings_tenant_isolation ON tenant_archive_settings
    FOR ALL
    USING (
        tenant_id = current_setting('app.current_tenant_id', true)::uuid
        OR current_setting('app.bypass_rls', true) = 'true'
    );

CREATE POLICY tenant_archive_settings_service_role ON tenant_archive_settings
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Trigger for updated_at
CREATE TRIGGER update_tenant_archive_settings_updated_at
    BEFORE UPDATE ON tenant_archive_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- DPO-06: Provider Whitelisting per Tenant
-- ============================================================================

CREATE TABLE IF NOT EXISTS tenant_provider_whitelist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

    -- Provider configuration
    provider llm_provider NOT NULL,
    is_allowed BOOLEAN DEFAULT true,

    -- Restrictions
    eu_only_enforced BOOLEAN DEFAULT false,  -- Force EU-only for this provider
    max_tokens_limit INTEGER,  -- Optional token limit override
    rate_limit_override INTEGER,  -- Optional rate limit override (requests/minute)

    -- Approval workflow
    requires_approval BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
    approved_at TIMESTAMPTZ,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Constraints
    UNIQUE(tenant_id, provider)
);

-- Indexes for tenant_provider_whitelist
CREATE INDEX idx_provider_whitelist_tenant ON tenant_provider_whitelist(tenant_id);
CREATE INDEX idx_provider_whitelist_provider ON tenant_provider_whitelist(provider);
CREATE INDEX idx_provider_whitelist_allowed ON tenant_provider_whitelist(is_allowed);

-- RLS for tenant_provider_whitelist
ALTER TABLE tenant_provider_whitelist ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_provider_whitelist_tenant_isolation ON tenant_provider_whitelist
    FOR ALL
    USING (
        tenant_id = current_setting('app.current_tenant_id', true)::uuid
        OR current_setting('app.bypass_rls', true) = 'true'
    );

CREATE POLICY tenant_provider_whitelist_service_role ON tenant_provider_whitelist
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Trigger for updated_at
CREATE TRIGGER update_tenant_provider_whitelist_updated_at
    BEFORE UPDATE ON tenant_provider_whitelist
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Function to check if archiving is enabled for a tenant
CREATE OR REPLACE FUNCTION is_archiving_enabled(p_tenant_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN COALESCE(
        (SELECT archiving_enabled FROM tenant_archive_settings WHERE tenant_id = p_tenant_id),
        false
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if a provider is whitelisted for a tenant
CREATE OR REPLACE FUNCTION is_provider_whitelisted(p_tenant_id UUID, p_provider llm_provider)
RETURNS BOOLEAN AS $$
DECLARE
    v_whitelist_exists BOOLEAN;
    v_is_allowed BOOLEAN;
BEGIN
    -- Check if tenant has any whitelist entries
    SELECT EXISTS(
        SELECT 1 FROM tenant_provider_whitelist WHERE tenant_id = p_tenant_id
    ) INTO v_whitelist_exists;

    -- If no whitelist exists, all providers are allowed (default behavior)
    IF NOT v_whitelist_exists THEN
        RETURN true;
    END IF;

    -- Check specific provider
    SELECT is_allowed INTO v_is_allowed
    FROM tenant_provider_whitelist
    WHERE tenant_id = p_tenant_id AND provider = p_provider;

    -- If provider not in whitelist, it's not allowed (whitelist mode)
    RETURN COALESCE(v_is_allowed, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to cleanup expired archives
CREATE OR REPLACE FUNCTION cleanup_expired_archives()
RETURNS INTEGER AS $$
DECLARE
    v_deleted_count INTEGER;
BEGIN
    DELETE FROM prompt_archive
    WHERE expires_at IS NOT NULL AND expires_at < NOW();

    GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
    RETURN v_deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- Comments
-- ============================================================================

COMMENT ON TABLE prompt_archive IS 'DPO-05: Opt-in storage of prompts/responses for human oversight review (EU AI Act Art. 14)';
COMMENT ON TABLE tenant_archive_settings IS 'DPO-05: Per-tenant settings for prompt archiving opt-in';
COMMENT ON TABLE tenant_provider_whitelist IS 'DPO-06: Per-tenant provider access control and whitelisting';

COMMENT ON COLUMN prompt_archive.prompt_hash IS 'SHA-256 hash of prompt for deduplication without storing content';
COMMENT ON COLUMN prompt_archive.review_status IS 'Human oversight status: pending, reviewed, flagged, corrected, archived';
COMMENT ON COLUMN prompt_archive.risk_level IS 'Automated risk assessment based on PII detection and content analysis';

COMMENT ON COLUMN tenant_archive_settings.archiving_enabled IS 'Master switch for prompt archiving (opt-in required)';
COMMENT ON COLUMN tenant_archive_settings.archive_prompts IS 'Store actual prompt text (requires explicit consent)';
COMMENT ON COLUMN tenant_archive_settings.archive_responses IS 'Store actual response text (requires explicit consent)';

COMMENT ON COLUMN tenant_provider_whitelist.is_allowed IS 'Whether this provider is allowed for the tenant';
COMMENT ON COLUMN tenant_provider_whitelist.eu_only_enforced IS 'Force EU-only data processing for this provider';
