-- Migration 016: Marketing Analytics & Permissions
-- Creates tables for website analytics tracking, marketing permissions, and team roles

-- ============================================================================
-- Part 1: Marketing Permissions System (TEAM-001)
-- ============================================================================

-- Marketing-specific permissions per user per tenant
CREATE TABLE IF NOT EXISTS marketing_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,  -- References auth.users(id)
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,

    -- Analytics Permissions
    analytics_view BOOLEAN DEFAULT false,
    analytics_export BOOLEAN DEFAULT false,

    -- SEO Permissions
    seo_view BOOLEAN DEFAULT false,
    seo_edit BOOLEAN DEFAULT false,
    seo_sitemap_manage BOOLEAN DEFAULT false,
    seo_robots_edit BOOLEAN DEFAULT false,

    -- Social Publishing Permissions
    social_view BOOLEAN DEFAULT false,
    social_create_draft BOOLEAN DEFAULT false,
    social_publish BOOLEAN DEFAULT false,
    social_schedule BOOLEAN DEFAULT false,
    social_manage_accounts BOOLEAN DEFAULT false,
    social_analytics_view BOOLEAN DEFAULT false,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, tenant_id)
);

-- Predefined marketing roles
CREATE TABLE IF NOT EXISTS marketing_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    permissions JSONB NOT NULL,
    is_system_role BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default marketing roles
INSERT INTO marketing_roles (name, description, permissions, is_system_role) VALUES
('marketing_viewer', 'Kann alle Marketing-Daten einsehen',
 '{"analytics_view": true, "seo_view": true, "social_view": true, "social_analytics_view": true}', true),
('content_creator', 'Kann Posts erstellen (nur Entwuerfe)',
 '{"analytics_view": true, "seo_view": true, "social_view": true, "social_create_draft": true, "social_analytics_view": true}', true),
('social_manager', 'Voller Zugriff auf Social Publishing',
 '{"analytics_view": true, "seo_view": true, "social_view": true, "social_create_draft": true, "social_publish": true, "social_schedule": true, "social_analytics_view": true}', true),
('seo_manager', 'Voller Zugriff auf SEO',
 '{"analytics_view": true, "analytics_export": true, "seo_view": true, "seo_edit": true, "seo_sitemap_manage": true, "seo_robots_edit": true}', true),
('marketing_admin', 'Vollzugriff auf alle Marketing-Funktionen',
 '{"analytics_view": true, "analytics_export": true, "seo_view": true, "seo_edit": true, "seo_sitemap_manage": true, "seo_robots_edit": true, "social_view": true, "social_create_draft": true, "social_publish": true, "social_schedule": true, "social_manage_accounts": true, "social_analytics_view": true}', true)
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- Part 2: Website Analytics Tables (Internal - Not Umami)
-- ============================================================================

-- Website visitor sessions
CREATE TABLE IF NOT EXISTS analytics_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id VARCHAR(64) NOT NULL UNIQUE,  -- Anonymous session identifier (hashed)

    -- Visitor info (anonymized, DSGVO-konform)
    country_code CHAR(2),              -- ISO 3166-1 alpha-2 (e.g., 'DE', 'AT', 'CH')
    region VARCHAR(100),               -- Region/State (optional, can be NULL for privacy)
    city VARCHAR(100),                 -- City (optional, can be NULL for privacy)
    device_type VARCHAR(20),           -- desktop, mobile, tablet
    browser VARCHAR(50),               -- Chrome, Firefox, Safari, etc.
    browser_version VARCHAR(20),
    os VARCHAR(50),                    -- Windows, macOS, Linux, iOS, Android
    os_version VARCHAR(20),
    screen_width INTEGER,
    screen_height INTEGER,

    -- UTM parameters
    utm_source VARCHAR(255),
    utm_medium VARCHAR(255),
    utm_campaign VARCHAR(255),
    utm_term VARCHAR(255),
    utm_content VARCHAR(255),

    -- Referrer
    referrer_url TEXT,
    referrer_domain VARCHAR(255),

    -- Session timing
    first_seen_at TIMESTAMPTZ DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),

    -- Aggregated metrics (updated on each pageview)
    pageview_count INTEGER DEFAULT 1,
    event_count INTEGER DEFAULT 0,
    total_duration_seconds INTEGER DEFAULT 0,

    -- Is this session still active? (last_seen < 30 min ago)
    is_bounced BOOLEAN DEFAULT true,  -- True if only 1 pageview

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Page views
CREATE TABLE IF NOT EXISTS analytics_pageviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id VARCHAR(64) NOT NULL REFERENCES analytics_sessions(session_id) ON DELETE CASCADE,

    -- Page info
    page_url TEXT NOT NULL,
    page_path VARCHAR(500) NOT NULL,
    page_title VARCHAR(500),

    -- Timing
    entered_at TIMESTAMPTZ DEFAULT NOW(),
    exited_at TIMESTAMPTZ,
    duration_seconds INTEGER,

    -- Scroll depth (0-100%)
    max_scroll_depth INTEGER,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Custom events (signups, button clicks, etc.)
CREATE TABLE IF NOT EXISTS analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id VARCHAR(64) NOT NULL REFERENCES analytics_sessions(session_id) ON DELETE CASCADE,

    -- Event info
    event_name VARCHAR(100) NOT NULL,   -- e.g., 'signup_started', 'cta_clicked', 'api_key_created'
    event_category VARCHAR(100),        -- e.g., 'conversion', 'engagement', 'navigation'
    event_data JSONB,                   -- Additional event-specific data

    -- Page context
    page_path VARCHAR(500),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily aggregated statistics (for fast queries)
CREATE TABLE IF NOT EXISTS analytics_daily_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stat_date DATE NOT NULL,

    -- Visitor metrics
    total_sessions INTEGER DEFAULT 0,
    unique_visitors INTEGER DEFAULT 0,  -- Approximate, based on session fingerprinting
    new_visitors INTEGER DEFAULT 0,
    returning_visitors INTEGER DEFAULT 0,

    -- Engagement metrics
    total_pageviews INTEGER DEFAULT 0,
    avg_session_duration_seconds INTEGER DEFAULT 0,
    avg_pages_per_session DECIMAL(5,2) DEFAULT 0,
    bounce_rate DECIMAL(5,2) DEFAULT 0,  -- Percentage (0-100)

    -- Device breakdown
    desktop_sessions INTEGER DEFAULT 0,
    mobile_sessions INTEGER DEFAULT 0,
    tablet_sessions INTEGER DEFAULT 0,

    -- Top metrics (stored as JSONB for flexibility)
    top_pages JSONB,        -- [{path: '/pricing', views: 150}, ...]
    top_referrers JSONB,    -- [{domain: 'google.com', count: 80}, ...]
    top_countries JSONB,    -- [{code: 'DE', count: 200}, ...]
    top_browsers JSONB,     -- [{name: 'Chrome', count: 150}, ...]

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(stat_date)
);

-- Conversion goals
CREATE TABLE IF NOT EXISTS analytics_goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,

    -- Goal type
    goal_type VARCHAR(50) NOT NULL,  -- 'event', 'pageview', 'duration', 'pages_per_session'

    -- Goal conditions (depends on type)
    event_name VARCHAR(100),         -- For 'event' type
    page_path_pattern VARCHAR(500),  -- For 'pageview' type (regex pattern)
    min_duration_seconds INTEGER,    -- For 'duration' type
    min_pages INTEGER,               -- For 'pages_per_session' type

    -- Goal value (for revenue tracking)
    value_per_conversion DECIMAL(10,2) DEFAULT 0,

    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Goal conversions
CREATE TABLE IF NOT EXISTS analytics_goal_conversions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID NOT NULL REFERENCES analytics_goals(id) ON DELETE CASCADE,
    session_id VARCHAR(64) NOT NULL REFERENCES analytics_sessions(session_id) ON DELETE CASCADE,

    converted_at TIMESTAMPTZ DEFAULT NOW(),
    conversion_value DECIMAL(10,2) DEFAULT 0,

    UNIQUE(goal_id, session_id)  -- One conversion per goal per session
);

-- Real-time active visitors (updated frequently, cleaned up hourly)
CREATE TABLE IF NOT EXISTS analytics_realtime (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id VARCHAR(64) NOT NULL UNIQUE,

    current_page_path VARCHAR(500),
    country_code CHAR(2),
    device_type VARCHAR(20),

    last_activity_at TIMESTAMPTZ DEFAULT NOW(),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Part 3: Marketing Audit Log
-- ============================================================================

CREATE TABLE IF NOT EXISTS marketing_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    user_email VARCHAR(255),

    -- Action info
    action VARCHAR(100) NOT NULL,      -- 'seo_page_updated', 'social_post_published', etc.
    resource_type VARCHAR(100),        -- 'seo_page', 'social_post', 'social_account', etc.
    resource_id UUID,

    -- Change details
    old_values JSONB,
    new_values JSONB,

    -- Context
    ip_address VARCHAR(45),
    user_agent TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Part 4: Indexes for Performance
-- ============================================================================

-- Marketing permissions indexes
CREATE INDEX IF NOT EXISTS idx_marketing_permissions_user ON marketing_permissions(user_id);
CREATE INDEX IF NOT EXISTS idx_marketing_permissions_tenant ON marketing_permissions(tenant_id);

-- Analytics sessions indexes
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_created ON analytics_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_country ON analytics_sessions(country_code);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_device ON analytics_sessions(device_type);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_last_seen ON analytics_sessions(last_seen_at DESC);

-- Analytics pageviews indexes
CREATE INDEX IF NOT EXISTS idx_analytics_pageviews_session ON analytics_pageviews(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_pageviews_path ON analytics_pageviews(page_path);
CREATE INDEX IF NOT EXISTS idx_analytics_pageviews_created ON analytics_pageviews(created_at DESC);

-- Analytics events indexes
CREATE INDEX IF NOT EXISTS idx_analytics_events_session ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_name ON analytics_events(event_name);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created ON analytics_events(created_at DESC);

-- Daily stats index
CREATE INDEX IF NOT EXISTS idx_analytics_daily_stats_date ON analytics_daily_stats(stat_date DESC);

-- Real-time visitors index
CREATE INDEX IF NOT EXISTS idx_analytics_realtime_activity ON analytics_realtime(last_activity_at DESC);

-- Audit log indexes
CREATE INDEX IF NOT EXISTS idx_marketing_audit_log_user ON marketing_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_marketing_audit_log_action ON marketing_audit_log(action);
CREATE INDEX IF NOT EXISTS idx_marketing_audit_log_created ON marketing_audit_log(created_at DESC);

-- ============================================================================
-- Part 5: Row Level Security
-- ============================================================================

ALTER TABLE marketing_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_pageviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_daily_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_goal_conversions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_realtime ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_audit_log ENABLE ROW LEVEL SECURITY;

-- Service role has full access to all tables
CREATE POLICY "service_role_marketing_permissions" ON marketing_permissions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_analytics_sessions" ON analytics_sessions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_analytics_pageviews" ON analytics_pageviews FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_analytics_events" ON analytics_events FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_analytics_daily_stats" ON analytics_daily_stats FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_analytics_goals" ON analytics_goals FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_analytics_goal_conversions" ON analytics_goal_conversions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_analytics_realtime" ON analytics_realtime FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_marketing_audit_log" ON marketing_audit_log FOR ALL TO service_role USING (true) WITH CHECK (true);

-- ============================================================================
-- Part 6: Helper Functions
-- ============================================================================

-- Check if user has specific marketing permission
CREATE OR REPLACE FUNCTION check_marketing_permission(
    p_user_id UUID,
    p_permission VARCHAR,
    p_tenant_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_has_permission BOOLEAN := false;
BEGIN
    -- System admins have all permissions
    IF EXISTS (SELECT 1 FROM system_admins WHERE user_id = p_user_id AND is_active = TRUE) THEN
        RETURN true;
    END IF;

    -- Check specific permission in marketing_permissions table
    EXECUTE format(
        'SELECT COALESCE(%I, false) FROM marketing_permissions WHERE user_id = $1 AND (tenant_id = $2 OR tenant_id IS NULL)',
        p_permission
    ) INTO v_has_permission USING p_user_id, p_tenant_id;

    RETURN COALESCE(v_has_permission, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant marketing role to user
CREATE OR REPLACE FUNCTION grant_marketing_role(
    p_user_id UUID,
    p_role_name VARCHAR,
    p_tenant_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_permissions JSONB;
BEGIN
    -- Get permissions from role
    SELECT permissions INTO v_permissions
    FROM marketing_roles
    WHERE name = p_role_name;

    IF v_permissions IS NULL THEN
        RETURN false;
    END IF;

    -- Upsert permissions
    INSERT INTO marketing_permissions (
        user_id, tenant_id,
        analytics_view, analytics_export,
        seo_view, seo_edit, seo_sitemap_manage, seo_robots_edit,
        social_view, social_create_draft, social_publish, social_schedule,
        social_manage_accounts, social_analytics_view
    ) VALUES (
        p_user_id, p_tenant_id,
        COALESCE((v_permissions->>'analytics_view')::boolean, false),
        COALESCE((v_permissions->>'analytics_export')::boolean, false),
        COALESCE((v_permissions->>'seo_view')::boolean, false),
        COALESCE((v_permissions->>'seo_edit')::boolean, false),
        COALESCE((v_permissions->>'seo_sitemap_manage')::boolean, false),
        COALESCE((v_permissions->>'seo_robots_edit')::boolean, false),
        COALESCE((v_permissions->>'social_view')::boolean, false),
        COALESCE((v_permissions->>'social_create_draft')::boolean, false),
        COALESCE((v_permissions->>'social_publish')::boolean, false),
        COALESCE((v_permissions->>'social_schedule')::boolean, false),
        COALESCE((v_permissions->>'social_manage_accounts')::boolean, false),
        COALESCE((v_permissions->>'social_analytics_view')::boolean, false)
    )
    ON CONFLICT (user_id, tenant_id) DO UPDATE SET
        analytics_view = COALESCE((v_permissions->>'analytics_view')::boolean, marketing_permissions.analytics_view),
        analytics_export = COALESCE((v_permissions->>'analytics_export')::boolean, marketing_permissions.analytics_export),
        seo_view = COALESCE((v_permissions->>'seo_view')::boolean, marketing_permissions.seo_view),
        seo_edit = COALESCE((v_permissions->>'seo_edit')::boolean, marketing_permissions.seo_edit),
        seo_sitemap_manage = COALESCE((v_permissions->>'seo_sitemap_manage')::boolean, marketing_permissions.seo_sitemap_manage),
        seo_robots_edit = COALESCE((v_permissions->>'seo_robots_edit')::boolean, marketing_permissions.seo_robots_edit),
        social_view = COALESCE((v_permissions->>'social_view')::boolean, marketing_permissions.social_view),
        social_create_draft = COALESCE((v_permissions->>'social_create_draft')::boolean, marketing_permissions.social_create_draft),
        social_publish = COALESCE((v_permissions->>'social_publish')::boolean, marketing_permissions.social_publish),
        social_schedule = COALESCE((v_permissions->>'social_schedule')::boolean, marketing_permissions.social_schedule),
        social_manage_accounts = COALESCE((v_permissions->>'social_manage_accounts')::boolean, marketing_permissions.social_manage_accounts),
        social_analytics_view = COALESCE((v_permissions->>'social_analytics_view')::boolean, marketing_permissions.social_analytics_view),
        updated_at = NOW();

    RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aggregate daily stats (run daily via cron)
CREATE OR REPLACE FUNCTION aggregate_analytics_daily_stats(p_date DATE DEFAULT CURRENT_DATE - 1)
RETURNS VOID AS $$
DECLARE
    v_stats RECORD;
BEGIN
    -- Calculate stats for the given date
    WITH session_stats AS (
        SELECT
            COUNT(*) as total_sessions,
            COUNT(DISTINCT session_id) as unique_visitors,
            AVG(total_duration_seconds) as avg_duration,
            AVG(pageview_count) as avg_pages,
            COUNT(*) FILTER (WHERE is_bounced = true)::DECIMAL / NULLIF(COUNT(*), 0) * 100 as bounce_rate,
            COUNT(*) FILTER (WHERE device_type = 'desktop') as desktop_sessions,
            COUNT(*) FILTER (WHERE device_type = 'mobile') as mobile_sessions,
            COUNT(*) FILTER (WHERE device_type = 'tablet') as tablet_sessions
        FROM analytics_sessions
        WHERE DATE(created_at) = p_date
    ),
    top_pages AS (
        SELECT jsonb_agg(jsonb_build_object('path', page_path, 'views', cnt) ORDER BY cnt DESC)
        FROM (
            SELECT page_path, COUNT(*) as cnt
            FROM analytics_pageviews
            WHERE DATE(created_at) = p_date
            GROUP BY page_path
            ORDER BY cnt DESC
            LIMIT 10
        ) sub
    ),
    top_referrers AS (
        SELECT jsonb_agg(jsonb_build_object('domain', referrer_domain, 'count', cnt) ORDER BY cnt DESC)
        FROM (
            SELECT referrer_domain, COUNT(*) as cnt
            FROM analytics_sessions
            WHERE DATE(created_at) = p_date AND referrer_domain IS NOT NULL
            GROUP BY referrer_domain
            ORDER BY cnt DESC
            LIMIT 10
        ) sub
    ),
    top_countries AS (
        SELECT jsonb_agg(jsonb_build_object('code', country_code, 'count', cnt) ORDER BY cnt DESC)
        FROM (
            SELECT country_code, COUNT(*) as cnt
            FROM analytics_sessions
            WHERE DATE(created_at) = p_date AND country_code IS NOT NULL
            GROUP BY country_code
            ORDER BY cnt DESC
            LIMIT 10
        ) sub
    ),
    top_browsers AS (
        SELECT jsonb_agg(jsonb_build_object('name', browser, 'count', cnt) ORDER BY cnt DESC)
        FROM (
            SELECT browser, COUNT(*) as cnt
            FROM analytics_sessions
            WHERE DATE(created_at) = p_date AND browser IS NOT NULL
            GROUP BY browser
            ORDER BY cnt DESC
            LIMIT 10
        ) sub
    ),
    pageview_count AS (
        SELECT COUNT(*) as total_pageviews
        FROM analytics_pageviews
        WHERE DATE(created_at) = p_date
    )
    INSERT INTO analytics_daily_stats (
        stat_date,
        total_sessions, unique_visitors, total_pageviews,
        avg_session_duration_seconds, avg_pages_per_session, bounce_rate,
        desktop_sessions, mobile_sessions, tablet_sessions,
        top_pages, top_referrers, top_countries, top_browsers
    )
    SELECT
        p_date,
        ss.total_sessions,
        ss.unique_visitors,
        pc.total_pageviews,
        COALESCE(ss.avg_duration, 0)::INTEGER,
        COALESCE(ss.avg_pages, 0),
        COALESCE(ss.bounce_rate, 0),
        ss.desktop_sessions,
        ss.mobile_sessions,
        ss.tablet_sessions,
        (SELECT * FROM top_pages),
        (SELECT * FROM top_referrers),
        (SELECT * FROM top_countries),
        (SELECT * FROM top_browsers)
    FROM session_stats ss, pageview_count pc
    ON CONFLICT (stat_date) DO UPDATE SET
        total_sessions = EXCLUDED.total_sessions,
        unique_visitors = EXCLUDED.unique_visitors,
        total_pageviews = EXCLUDED.total_pageviews,
        avg_session_duration_seconds = EXCLUDED.avg_session_duration_seconds,
        avg_pages_per_session = EXCLUDED.avg_pages_per_session,
        bounce_rate = EXCLUDED.bounce_rate,
        desktop_sessions = EXCLUDED.desktop_sessions,
        mobile_sessions = EXCLUDED.mobile_sessions,
        tablet_sessions = EXCLUDED.tablet_sessions,
        top_pages = EXCLUDED.top_pages,
        top_referrers = EXCLUDED.top_referrers,
        top_countries = EXCLUDED.top_countries,
        top_browsers = EXCLUDED.top_browsers,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Clean up old realtime data (run hourly)
CREATE OR REPLACE FUNCTION cleanup_analytics_realtime()
RETURNS VOID AS $$
BEGIN
    DELETE FROM analytics_realtime
    WHERE last_activity_at < NOW() - INTERVAL '30 minutes';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert default conversion goals
INSERT INTO analytics_goals (name, description, goal_type, event_name, is_active) VALUES
('Signup Started', 'User started the registration process', 'event', 'signup_started', true),
('Signup Completed', 'User completed registration', 'event', 'signup_completed', true),
('Login Success', 'User logged in successfully', 'event', 'login_success', true),
('API Key Created', 'User created an API key', 'event', 'api_key_created', true),
('Pricing Page Visit', 'User visited the pricing page', 'pageview', '^/pricing', true),
('Documentation Visit', 'User visited documentation', 'pageview', '^/docs', true),
('CTA Click', 'User clicked a call-to-action button', 'event', 'cta_click', true)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- Part 7: Grant Permissions
-- ============================================================================

GRANT SELECT, INSERT, UPDATE, DELETE ON marketing_permissions TO service_role;
GRANT SELECT ON marketing_roles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON analytics_sessions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON analytics_pageviews TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON analytics_events TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON analytics_daily_stats TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON analytics_goals TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON analytics_goal_conversions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON analytics_realtime TO service_role;
GRANT SELECT, INSERT ON marketing_audit_log TO service_role;

GRANT EXECUTE ON FUNCTION check_marketing_permission TO service_role;
GRANT EXECUTE ON FUNCTION grant_marketing_role TO service_role;
GRANT EXECUTE ON FUNCTION aggregate_analytics_daily_stats TO service_role;
GRANT EXECUTE ON FUNCTION cleanup_analytics_realtime TO service_role;
