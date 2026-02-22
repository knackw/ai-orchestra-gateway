-- Migration 018: Social Publishing Tables
-- Description: Creates tables for social media account management, post publishing, analytics, and audit history
-- Version: 1.0.0
-- Date: 2025-12-11

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. SOCIAL ACCOUNTS TABLE
-- =====================================================
-- Stores connected social media accounts with encrypted tokens
CREATE TABLE IF NOT EXISTS social_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('facebook', 'linkedin', 'x', 'instagram', 'threads')),
    account_name VARCHAR(255),
    account_id VARCHAR(255),
    -- Encrypted tokens using pgcrypto
    access_token TEXT,
    refresh_token TEXT,
    token_expires_at TIMESTAMP WITH TIME ZONE,
    profile_image VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    UNIQUE(tenant_id, platform, account_id),
    CHECK (account_name IS NOT NULL OR account_id IS NOT NULL)
);

-- Index for faster lookups
CREATE INDEX idx_social_accounts_tenant_id ON social_accounts(tenant_id);
CREATE INDEX idx_social_accounts_platform ON social_accounts(platform);
CREATE INDEX idx_social_accounts_is_active ON social_accounts(is_active) WHERE is_active = true;

-- RLS Policies for social_accounts
ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;

-- Tenants can only see their own accounts
CREATE POLICY social_accounts_tenant_isolation ON social_accounts
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

-- System admins can see all accounts
CREATE POLICY social_accounts_system_admin_all ON social_accounts
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM auth.users
            WHERE auth.users.id = auth.uid()
            AND auth.users.role = 'system_admin'
        )
    );

-- =====================================================
-- 2. SOCIAL POSTS TABLE
-- =====================================================
-- Stores social media posts with scheduling and approval workflow
CREATE TABLE IF NOT EXISTS social_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    title VARCHAR(255),
    content TEXT NOT NULL,
    -- Media URLs stored as JSON array
    media_urls JSONB DEFAULT '[]'::JSONB,
    -- Target platforms stored as JSON array
    platforms JSONB NOT NULL,
    -- Post lifecycle status
    status VARCHAR(50) DEFAULT 'draft' CHECK (
        status IN ('draft', 'pending_approval', 'approved', 'scheduled', 'published', 'failed')
    ),
    scheduled_at TIMESTAMP WITH TIME ZONE,
    published_at TIMESTAMP WITH TIME ZONE,
    -- Platform-specific post IDs stored as JSON object
    platform_post_ids JSONB DEFAULT '{}'::JSONB,
    -- Approval workflow
    approval_status VARCHAR(50) CHECK (
        approval_status IN ('pending', 'approved', 'rejected')
    ),
    approved_by UUID REFERENCES auth.users(id),
    approval_comment TEXT,
    approval_at TIMESTAMP WITH TIME ZONE,
    -- Audit fields
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    CHECK (jsonb_typeof(platforms) = 'array' AND jsonb_array_length(platforms) > 0),
    CHECK (jsonb_typeof(media_urls) = 'array'),
    CHECK (jsonb_typeof(platform_post_ids) = 'object'),
    CHECK (scheduled_at IS NULL OR scheduled_at > CURRENT_TIMESTAMP OR status IN ('published', 'failed')),
    CHECK (approval_status IS NULL OR status IN ('pending_approval', 'approved', 'scheduled', 'published'))
);

-- Indexes for faster queries
CREATE INDEX idx_social_posts_tenant_id ON social_posts(tenant_id);
CREATE INDEX idx_social_posts_status ON social_posts(status);
CREATE INDEX idx_social_posts_scheduled_at ON social_posts(scheduled_at) WHERE scheduled_at IS NOT NULL;
CREATE INDEX idx_social_posts_published_at ON social_posts(published_at) WHERE published_at IS NOT NULL;
CREATE INDEX idx_social_posts_created_by ON social_posts(created_by);
CREATE INDEX idx_social_posts_platforms ON social_posts USING GIN(platforms);

-- RLS Policies for social_posts
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;

-- Tenants can only see their own posts
CREATE POLICY social_posts_tenant_isolation ON social_posts
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

-- System admins can see all posts
CREATE POLICY social_posts_system_admin_all ON social_posts
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM auth.users
            WHERE auth.users.id = auth.uid()
            AND auth.users.role = 'system_admin'
        )
    );

-- =====================================================
-- 3. SOCIAL POST ANALYTICS TABLE
-- =====================================================
-- Stores analytics data fetched from social media platforms
CREATE TABLE IF NOT EXISTS social_post_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES social_posts(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('facebook', 'linkedin', 'x', 'instagram', 'threads')),
    -- Engagement metrics
    impressions INTEGER DEFAULT 0,
    reach INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    saves INTEGER DEFAULT 0,
    engagement_rate DECIMAL(5,2),
    -- Metadata
    fetched_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    UNIQUE(post_id, platform, fetched_at),
    CHECK (impressions >= 0),
    CHECK (reach >= 0),
    CHECK (likes >= 0),
    CHECK (comments >= 0),
    CHECK (shares >= 0),
    CHECK (clicks >= 0),
    CHECK (saves >= 0),
    CHECK (engagement_rate >= 0 AND engagement_rate <= 100)
);

-- Indexes for analytics queries
CREATE INDEX idx_social_post_analytics_post_id ON social_post_analytics(post_id);
CREATE INDEX idx_social_post_analytics_platform ON social_post_analytics(platform);
CREATE INDEX idx_social_post_analytics_fetched_at ON social_post_analytics(fetched_at);

-- RLS Policies for social_post_analytics
ALTER TABLE social_post_analytics ENABLE ROW LEVEL SECURITY;

-- Tenants can only see analytics for their own posts
CREATE POLICY social_post_analytics_tenant_isolation ON social_post_analytics
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM social_posts
            WHERE social_posts.id = social_post_analytics.post_id
            AND social_posts.tenant_id = current_setting('app.current_tenant_id')::UUID
        )
    );

-- System admins can see all analytics
CREATE POLICY social_post_analytics_system_admin_all ON social_post_analytics
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM auth.users
            WHERE auth.users.id = auth.uid()
            AND auth.users.role = 'system_admin'
        )
    );

-- =====================================================
-- 4. SOCIAL POST HISTORY TABLE
-- =====================================================
-- Audit trail for all changes to social posts
CREATE TABLE IF NOT EXISTS social_post_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES social_posts(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL CHECK (
        action IN ('created', 'edited', 'scheduled', 'rescheduled', 'submitted_for_approval',
                   'approved', 'rejected', 'published', 'failed', 'cancelled', 'deleted')
    ),
    changed_by UUID REFERENCES auth.users(id),
    changes JSONB DEFAULT '{}'::JSONB,
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Constraints
    CHECK (jsonb_typeof(changes) = 'object')
);

-- Indexes for history queries
CREATE INDEX idx_social_post_history_post_id ON social_post_history(post_id);
CREATE INDEX idx_social_post_history_action ON social_post_history(action);
CREATE INDEX idx_social_post_history_changed_by ON social_post_history(changed_by);
CREATE INDEX idx_social_post_history_created_at ON social_post_history(created_at);

-- RLS Policies for social_post_history
ALTER TABLE social_post_history ENABLE ROW LEVEL SECURITY;

-- Tenants can only see history for their own posts
CREATE POLICY social_post_history_tenant_isolation ON social_post_history
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM social_posts
            WHERE social_posts.id = social_post_history.post_id
            AND social_posts.tenant_id = current_setting('app.current_tenant_id')::UUID
        )
    );

-- System admins can see all history
CREATE POLICY social_post_history_system_admin_all ON social_post_history
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM auth.users
            WHERE auth.users.id = auth.uid()
            AND auth.users.role = 'system_admin'
        )
    );

-- =====================================================
-- 5. TRIGGERS
-- =====================================================

-- Trigger to update updated_at timestamp on social_accounts
CREATE OR REPLACE FUNCTION update_social_accounts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER social_accounts_updated_at
    BEFORE UPDATE ON social_accounts
    FOR EACH ROW
    EXECUTE FUNCTION update_social_accounts_updated_at();

-- Trigger to update updated_at timestamp on social_posts
CREATE OR REPLACE FUNCTION update_social_posts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER social_posts_updated_at
    BEFORE UPDATE ON social_posts
    FOR EACH ROW
    EXECUTE FUNCTION update_social_posts_updated_at();

-- Trigger to automatically log changes to social_posts
CREATE OR REPLACE FUNCTION log_social_post_changes()
RETURNS TRIGGER AS $$
DECLARE
    action_type VARCHAR(50);
    changes_json JSONB;
BEGIN
    -- Determine action type
    IF TG_OP = 'INSERT' THEN
        action_type := 'created';
        changes_json := jsonb_build_object(
            'initial_status', NEW.status,
            'platforms', NEW.platforms
        );
    ELSIF TG_OP = 'UPDATE' THEN
        -- Detect specific state changes
        IF OLD.status != NEW.status THEN
            CASE NEW.status
                WHEN 'pending_approval' THEN action_type := 'submitted_for_approval';
                WHEN 'approved' THEN action_type := 'approved';
                WHEN 'scheduled' THEN
                    IF OLD.status = 'approved' THEN
                        action_type := 'scheduled';
                    ELSE
                        action_type := 'rescheduled';
                    END IF;
                WHEN 'published' THEN action_type := 'published';
                WHEN 'failed' THEN action_type := 'failed';
                ELSE action_type := 'edited';
            END CASE;
        ELSE
            action_type := 'edited';
        END IF;

        -- Build changes object
        changes_json := jsonb_build_object(
            'old_status', OLD.status,
            'new_status', NEW.status,
            'old_scheduled_at', OLD.scheduled_at,
            'new_scheduled_at', NEW.scheduled_at,
            'content_changed', OLD.content != NEW.content,
            'platforms_changed', OLD.platforms::text != NEW.platforms::text
        );
    ELSIF TG_OP = 'DELETE' THEN
        action_type := 'deleted';
        changes_json := jsonb_build_object(
            'final_status', OLD.status
        );

        INSERT INTO social_post_history (post_id, action, changed_by, changes)
        VALUES (OLD.id, action_type, auth.uid(), changes_json);

        RETURN OLD;
    END IF;

    -- Insert history record
    INSERT INTO social_post_history (post_id, action, changed_by, changes, comment)
    VALUES (
        NEW.id,
        action_type,
        auth.uid(),
        changes_json,
        CASE
            WHEN action_type = 'approved' THEN NEW.approval_comment
            WHEN action_type = 'rejected' THEN NEW.approval_comment
            ELSE NULL
        END
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER social_posts_log_changes
    AFTER INSERT OR UPDATE OR DELETE ON social_posts
    FOR EACH ROW
    EXECUTE FUNCTION log_social_post_changes();

-- =====================================================
-- 6. HELPER FUNCTIONS
-- =====================================================

-- Function to encrypt sensitive token data
CREATE OR REPLACE FUNCTION encrypt_token(token TEXT, encryption_key TEXT)
RETURNS TEXT AS $$
BEGIN
    IF token IS NULL OR token = '' THEN
        RETURN NULL;
    END IF;
    RETURN encode(
        pgp_sym_encrypt(token, encryption_key),
        'base64'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to decrypt sensitive token data
CREATE OR REPLACE FUNCTION decrypt_token(encrypted_token TEXT, encryption_key TEXT)
RETURNS TEXT AS $$
BEGIN
    IF encrypted_token IS NULL OR encrypted_token = '' THEN
        RETURN NULL;
    END IF;
    RETURN pgp_sym_decrypt(
        decode(encrypted_token, 'base64'),
        encryption_key
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get active social accounts for a tenant
CREATE OR REPLACE FUNCTION get_active_social_accounts(p_tenant_id UUID, p_platform VARCHAR DEFAULT NULL)
RETURNS TABLE (
    id UUID,
    platform VARCHAR,
    account_name VARCHAR,
    account_id VARCHAR,
    profile_image VARCHAR,
    token_expires_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        sa.id,
        sa.platform,
        sa.account_name,
        sa.account_id,
        sa.profile_image,
        sa.token_expires_at
    FROM social_accounts sa
    WHERE sa.tenant_id = p_tenant_id
    AND sa.is_active = true
    AND (p_platform IS NULL OR sa.platform = p_platform)
    ORDER BY sa.platform, sa.account_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get scheduled posts that need to be published
CREATE OR REPLACE FUNCTION get_posts_to_publish()
RETURNS TABLE (
    id UUID,
    tenant_id UUID,
    content TEXT,
    media_urls JSONB,
    platforms JSONB,
    scheduled_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        sp.id,
        sp.tenant_id,
        sp.content,
        sp.media_urls,
        sp.platforms,
        sp.scheduled_at
    FROM social_posts sp
    WHERE sp.status = 'scheduled'
    AND sp.scheduled_at <= CURRENT_TIMESTAMP
    ORDER BY sp.scheduled_at ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate engagement rate
CREATE OR REPLACE FUNCTION calculate_engagement_rate(
    p_post_id UUID,
    p_platform VARCHAR
)
RETURNS DECIMAL(5,2) AS $$
DECLARE
    v_impressions INTEGER;
    v_total_engagements INTEGER;
    v_engagement_rate DECIMAL(5,2);
BEGIN
    -- Get latest analytics for this post and platform
    SELECT impressions, (likes + comments + shares + clicks)
    INTO v_impressions, v_total_engagements
    FROM social_post_analytics
    WHERE post_id = p_post_id
    AND platform = p_platform
    ORDER BY fetched_at DESC
    LIMIT 1;

    -- Calculate engagement rate
    IF v_impressions IS NULL OR v_impressions = 0 THEN
        RETURN 0.00;
    END IF;

    v_engagement_rate := (v_total_engagements::DECIMAL / v_impressions::DECIMAL) * 100;

    -- Cap at 100%
    IF v_engagement_rate > 100 THEN
        v_engagement_rate := 100.00;
    END IF;

    RETURN ROUND(v_engagement_rate, 2);
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 7. COMMENTS
-- =====================================================

COMMENT ON TABLE social_accounts IS 'Stores connected social media accounts with encrypted OAuth tokens';
COMMENT ON TABLE social_posts IS 'Social media posts with multi-platform publishing and approval workflow';
COMMENT ON TABLE social_post_analytics IS 'Analytics data fetched from social media platforms';
COMMENT ON TABLE social_post_history IS 'Audit trail for all changes to social posts';

COMMENT ON COLUMN social_accounts.access_token IS 'OAuth access token (encrypted with pgcrypto)';
COMMENT ON COLUMN social_accounts.refresh_token IS 'OAuth refresh token (encrypted with pgcrypto)';
COMMENT ON COLUMN social_posts.platforms IS 'JSON array of target platforms: ["facebook", "linkedin", "x"]';
COMMENT ON COLUMN social_posts.media_urls IS 'JSON array of image/video URLs for the post';
COMMENT ON COLUMN social_posts.platform_post_ids IS 'JSON object mapping platforms to their post IDs: {"facebook": "123", "linkedin": "456"}';
COMMENT ON COLUMN social_posts.approval_status IS 'Approval workflow status for compliance and review';
COMMENT ON COLUMN social_post_analytics.engagement_rate IS 'Calculated engagement rate as percentage (0-100)';

-- =====================================================
-- 8. GRANTS
-- =====================================================

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON social_accounts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON social_posts TO authenticated;
GRANT SELECT, INSERT, UPDATE ON social_post_analytics TO authenticated;
GRANT SELECT, INSERT ON social_post_history TO authenticated;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION get_active_social_accounts TO authenticated;
GRANT EXECUTE ON FUNCTION get_posts_to_publish TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_engagement_rate TO authenticated;

-- Migration completed successfully
-- Version: 1.0.0
-- Tables created: social_accounts, social_posts, social_post_analytics, social_post_history
-- RLS policies enabled for multi-tenant isolation
-- Triggers configured for automatic change tracking
-- Helper functions created for token encryption and analytics
