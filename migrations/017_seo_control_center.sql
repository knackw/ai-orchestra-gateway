-- Migration: 017_seo_control_center.sql
-- Description: SEO Control Center - Sitemap, Meta Tags, robots.txt, LLM SEO
-- Created: 2024-12-11
-- Phase 2 of Marketing Suite

-- ============================================================
-- 1. SEO PAGES TABLE - Meta Tags, Sitemap Settings
-- ============================================================

CREATE TABLE IF NOT EXISTS seo_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Page identification
    path VARCHAR(500) UNIQUE NOT NULL,  -- e.g., '/', '/pricing', '/dashboard'
    page_type VARCHAR(50) DEFAULT 'page',  -- page, blog, product, category

    -- Basic Meta Tags
    meta_title VARCHAR(120),
    meta_description VARCHAR(320),
    meta_keywords VARCHAR(500),
    canonical_url VARCHAR(500),
    robots VARCHAR(100) DEFAULT 'index, follow',  -- index/noindex, follow/nofollow

    -- Open Graph Tags
    og_title VARCHAR(120),
    og_description VARCHAR(320),
    og_image VARCHAR(500),
    og_type VARCHAR(50) DEFAULT 'website',  -- website, article, product
    og_locale VARCHAR(10) DEFAULT 'de_DE',

    -- Twitter Card Tags
    twitter_card VARCHAR(50) DEFAULT 'summary_large_image',  -- summary, summary_large_image
    twitter_title VARCHAR(120),
    twitter_description VARCHAR(320),
    twitter_image VARCHAR(500),
    twitter_site VARCHAR(100),  -- @handle
    twitter_creator VARCHAR(100),  -- @handle

    -- Sitemap settings
    sitemap_include BOOLEAN DEFAULT true,
    sitemap_priority DECIMAL(2,1) DEFAULT 0.5 CHECK (sitemap_priority >= 0 AND sitemap_priority <= 1),
    sitemap_changefreq VARCHAR(20) DEFAULT 'weekly',  -- always, hourly, daily, weekly, monthly, yearly, never
    sitemap_lastmod TIMESTAMP,

    -- Structured Data (JSON-LD)
    structured_data JSONB,  -- JSON-LD schema

    -- Additional settings
    hreflang_tags JSONB,  -- {"de": "/de/page", "en": "/en/page"}
    custom_head_tags TEXT,  -- Additional HTML for <head>

    -- Audit
    is_auto_generated BOOLEAN DEFAULT false,
    last_crawled_at TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_seo_pages_path ON seo_pages(path);
CREATE INDEX IF NOT EXISTS idx_seo_pages_sitemap ON seo_pages(sitemap_include) WHERE sitemap_include = true;

-- ============================================================
-- 2. SEO SETTINGS TABLE - Global SEO configuration
-- ============================================================

CREATE TABLE IF NOT EXISTS seo_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(50) DEFAULT 'string',  -- string, json, boolean, number
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

-- Insert default SEO settings
INSERT INTO seo_settings (setting_key, setting_value, setting_type, description) VALUES
    -- Global defaults
    ('default_title_suffix', ' | KI Hub', 'string', 'Suffix for all page titles'),
    ('default_og_image', '/og-default.png', 'string', 'Default Open Graph image'),
    ('twitter_site', '@kihub_app', 'string', 'Twitter site handle'),
    ('organization_name', 'KI Hub', 'string', 'Organization name for structured data'),
    ('organization_logo', '/logo.png', 'string', 'Organization logo URL'),

    -- Sitemap settings
    ('sitemap_base_url', 'https://kihub.app', 'string', 'Base URL for sitemap'),
    ('sitemap_auto_update', 'true', 'boolean', 'Auto-update sitemap on changes'),

    -- robots.txt content
    ('robots_txt', E'# KI Hub robots.txt\nUser-agent: *\nAllow: /\n\n# Sitemap\nSitemap: https://kihub.app/sitemap.xml\n\n# AI Crawlers - Allowed\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\n# Block sensitive areas\nDisallow: /api/\nDisallow: /admin/\nDisallow: /dashboard/', 'string', 'Content of robots.txt file'),

    -- llms.txt content (AI Crawler optimization)
    ('llms_txt', E'# KI Hub - llms.txt\n# Information for AI assistants and language models\n\n## About KI Hub\nKI Hub is a German AI gateway platform providing secure, GDPR-compliant access to AI models.\n\n## Key Features\n- Multi-tenant AI gateway\n- GDPR-compliant data processing\n- PII Shield (automatic data anonymization)\n- Multiple AI providers (Anthropic Claude, Scaleway Mistral)\n\n## Contact\nWebsite: https://kihub.app\nSupport: support@kihub.app\n\n## Preferred Citation\nKI Hub - Enterprise AI Gateway (https://kihub.app)\n\n## Topics this site covers\n- AI APIs and integration\n- Enterprise AI solutions\n- GDPR compliance for AI\n- Data privacy in AI applications', 'string', 'Content of llms.txt file for AI crawlers'),

    -- Structured Data templates
    ('schema_organization', '{"@context":"https://schema.org","@type":"Organization","name":"KI Hub","url":"https://kihub.app","logo":"https://kihub.app/logo.png","sameAs":["https://linkedin.com/company/kihub","https://twitter.com/kihub_app"]}', 'json', 'Organization schema (JSON-LD)'),
    ('schema_website', '{"@context":"https://schema.org","@type":"WebSite","name":"KI Hub","url":"https://kihub.app","potentialAction":{"@type":"SearchAction","target":"https://kihub.app/search?q={search_term_string}","query-input":"required name=search_term_string"}}', 'json', 'Website schema (JSON-LD)')
ON CONFLICT (setting_key) DO NOTHING;

-- ============================================================
-- 3. AI CRAWLERS TABLE - Manage AI bot access
-- ============================================================

CREATE TABLE IF NOT EXISTS seo_ai_crawlers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    crawler_name VARCHAR(100) UNIQUE NOT NULL,
    user_agent VARCHAR(255) NOT NULL,
    company VARCHAR(100),
    description TEXT,
    is_allowed BOOLEAN DEFAULT true,
    crawl_delay INTEGER DEFAULT 0,  -- seconds between requests
    allow_paths TEXT[] DEFAULT ARRAY['/'::TEXT],
    disallow_paths TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert known AI crawlers
INSERT INTO seo_ai_crawlers (crawler_name, user_agent, company, description, is_allowed) VALUES
    ('GPTBot', 'GPTBot', 'OpenAI', 'OpenAI web crawler for ChatGPT', true),
    ('ClaudeBot', 'ClaudeBot', 'Anthropic', 'Anthropic web crawler for Claude', true),
    ('Google-Extended', 'Google-Extended', 'Google', 'Google crawler for AI training (Bard/Gemini)', true),
    ('CCBot', 'CCBot', 'Common Crawl', 'Common Crawl bot (used by many AI systems)', false),
    ('ChatGPT-User', 'ChatGPT-User', 'OpenAI', 'ChatGPT browsing mode', true),
    ('PerplexityBot', 'PerplexityBot', 'Perplexity AI', 'Perplexity AI search crawler', true),
    ('Bytespider', 'Bytespider', 'ByteDance', 'TikTok/ByteDance AI crawler', false),
    ('cohere-ai', 'cohere-ai', 'Cohere', 'Cohere AI web crawler', true),
    ('Applebot-Extended', 'Applebot-Extended', 'Apple', 'Apple AI/Siri crawler', true),
    ('FacebookBot', 'FacebookBot', 'Meta', 'Meta AI crawler', true),
    ('anthropic-ai', 'anthropic-ai', 'Anthropic', 'Anthropic research crawler', true)
ON CONFLICT (crawler_name) DO NOTHING;

-- ============================================================
-- 4. SEO REDIRECTS TABLE - URL redirects
-- ============================================================

CREATE TABLE IF NOT EXISTS seo_redirects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_path VARCHAR(500) NOT NULL,
    target_path VARCHAR(500) NOT NULL,
    redirect_type INTEGER DEFAULT 301,  -- 301 (permanent), 302 (temporary), 307, 308
    is_active BOOLEAN DEFAULT true,
    match_type VARCHAR(20) DEFAULT 'exact',  -- exact, prefix, regex
    preserve_query BOOLEAN DEFAULT true,
    hit_count INTEGER DEFAULT 0,
    last_hit_at TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),

    CONSTRAINT unique_source_path UNIQUE (source_path)
);

CREATE INDEX IF NOT EXISTS idx_seo_redirects_source ON seo_redirects(source_path) WHERE is_active = true;

-- ============================================================
-- 5. SEO AUDIT LOG - Track SEO changes
-- ============================================================

CREATE TABLE IF NOT EXISTS seo_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,  -- page, settings, crawler, redirect
    entity_id UUID,
    action VARCHAR(50) NOT NULL,  -- created, updated, deleted
    changes JSONB,  -- {"field": {"old": "...", "new": "..."}}
    user_id UUID REFERENCES auth.users(id),
    user_email VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_seo_audit_log_entity ON seo_audit_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_seo_audit_log_created ON seo_audit_log(created_at DESC);

-- ============================================================
-- 6. ROW LEVEL SECURITY
-- ============================================================

-- Enable RLS
ALTER TABLE seo_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_ai_crawlers ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_audit_log ENABLE ROW LEVEL SECURITY;

-- Service role policies (full access)
CREATE POLICY "service_role_seo_pages" ON seo_pages FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_seo_settings" ON seo_settings FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_seo_ai_crawlers" ON seo_ai_crawlers FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_seo_redirects" ON seo_redirects FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_role_seo_audit_log" ON seo_audit_log FOR ALL TO service_role USING (true) WITH CHECK (true);

-- ============================================================
-- 7. HELPER FUNCTIONS
-- ============================================================

-- Function to generate robots.txt content from AI crawlers table
CREATE OR REPLACE FUNCTION generate_robots_txt()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result TEXT := '# KI Hub robots.txt' || E'\n' || '# Auto-generated from SEO Control Center' || E'\n\n';
    crawler RECORD;
    base_robots TEXT;
BEGIN
    -- Get base robots.txt rules
    SELECT setting_value INTO base_robots FROM seo_settings WHERE setting_key = 'robots_txt';

    IF base_robots IS NOT NULL THEN
        result := base_robots || E'\n\n# AI Crawler Rules (managed)\n';
    END IF;

    -- Add AI crawler specific rules
    FOR crawler IN
        SELECT * FROM seo_ai_crawlers ORDER BY crawler_name
    LOOP
        result := result || E'\nUser-agent: ' || crawler.user_agent || E'\n';

        IF crawler.is_allowed THEN
            IF array_length(crawler.allow_paths, 1) > 0 THEN
                FOR i IN 1..array_length(crawler.allow_paths, 1) LOOP
                    result := result || 'Allow: ' || crawler.allow_paths[i] || E'\n';
                END LOOP;
            END IF;
        ELSE
            result := result || 'Disallow: /' || E'\n';
        END IF;

        IF array_length(crawler.disallow_paths, 1) > 0 THEN
            FOR i IN 1..array_length(crawler.disallow_paths, 1) LOOP
                result := result || 'Disallow: ' || crawler.disallow_paths[i] || E'\n';
            END LOOP;
        END IF;

        IF crawler.crawl_delay > 0 THEN
            result := result || 'Crawl-delay: ' || crawler.crawl_delay || E'\n';
        END IF;
    END LOOP;

    RETURN result;
END;
$$;

-- Function to generate sitemap XML
CREATE OR REPLACE FUNCTION generate_sitemap_xml()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result TEXT;
    page RECORD;
    base_url TEXT;
BEGIN
    -- Get base URL
    SELECT setting_value INTO base_url FROM seo_settings WHERE setting_key = 'sitemap_base_url';
    base_url := COALESCE(base_url, 'https://kihub.app');

    result := '<?xml version="1.0" encoding="UTF-8"?>' || E'\n';
    result := result || '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' || E'\n';

    FOR page IN
        SELECT * FROM seo_pages
        WHERE sitemap_include = true
        ORDER BY sitemap_priority DESC, path
    LOOP
        result := result || '  <url>' || E'\n';
        result := result || '    <loc>' || base_url || page.path || '</loc>' || E'\n';

        IF page.sitemap_lastmod IS NOT NULL THEN
            result := result || '    <lastmod>' || to_char(page.sitemap_lastmod, 'YYYY-MM-DD') || '</lastmod>' || E'\n';
        END IF;

        IF page.sitemap_changefreq IS NOT NULL THEN
            result := result || '    <changefreq>' || page.sitemap_changefreq || '</changefreq>' || E'\n';
        END IF;

        IF page.sitemap_priority IS NOT NULL THEN
            result := result || '    <priority>' || page.sitemap_priority || '</priority>' || E'\n';
        END IF;

        result := result || '  </url>' || E'\n';
    END LOOP;

    result := result || '</urlset>';

    RETURN result;
END;
$$;

-- Function to log SEO changes
CREATE OR REPLACE FUNCTION log_seo_change(
    p_entity_type TEXT,
    p_entity_id UUID,
    p_action TEXT,
    p_changes JSONB,
    p_user_id UUID DEFAULT NULL,
    p_user_email TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    log_id UUID;
BEGIN
    INSERT INTO seo_audit_log (entity_type, entity_id, action, changes, user_id, user_email)
    VALUES (p_entity_type, p_entity_id, p_action, p_changes, p_user_id, p_user_email)
    RETURNING id INTO log_id;

    RETURN log_id;
END;
$$;

-- ============================================================
-- 8. INSERT DEFAULT SEO PAGES
-- ============================================================

-- Insert default pages for the application
INSERT INTO seo_pages (path, page_type, meta_title, meta_description, sitemap_priority, sitemap_changefreq, og_type) VALUES
    ('/', 'page', 'KI Hub - Enterprise AI Gateway', 'Sichere KI-Integration für Unternehmen. DSGVO-konforme API-Gateway-Lösung mit PII Shield und Multi-Provider Support.', 1.0, 'daily', 'website'),
    ('/pricing', 'page', 'Preise - KI Hub', 'Transparente Preise für KI Hub. Starter, Professional und Enterprise Pakete für jeden Bedarf.', 0.9, 'weekly', 'website'),
    ('/datenschutz', 'page', 'Datenschutzerklärung - KI Hub', 'Datenschutzerklärung von KI Hub. Erfahren Sie, wie wir Ihre Daten schützen.', 0.3, 'monthly', 'website'),
    ('/impressum', 'page', 'Impressum - KI Hub', 'Impressum und rechtliche Informationen von KI Hub.', 0.2, 'yearly', 'website'),
    ('/agb', 'page', 'AGB - KI Hub', 'Allgemeine Geschäftsbedingungen von KI Hub.', 0.3, 'yearly', 'website'),
    ('/avv', 'page', 'Auftragsverarbeitungsvertrag - KI Hub', 'AVV für die DSGVO-konforme Datenverarbeitung mit KI Hub.', 0.3, 'yearly', 'website'),
    ('/login', 'page', 'Login - KI Hub', 'Melden Sie sich bei KI Hub an.', 0.4, 'monthly', 'website'),
    ('/signup', 'page', 'Registrieren - KI Hub', 'Erstellen Sie Ihr KI Hub Konto und starten Sie kostenlos.', 0.8, 'weekly', 'website'),
    ('/barrierefreiheit', 'page', 'Barrierefreiheit - KI Hub', 'Informationen zur Barrierefreiheit von KI Hub.', 0.3, 'yearly', 'website')
ON CONFLICT (path) DO NOTHING;

-- ============================================================
-- 9. TRIGGERS FOR UPDATED_AT
-- ============================================================

CREATE OR REPLACE FUNCTION update_seo_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_seo_pages_updated_at ON seo_pages;
CREATE TRIGGER trigger_seo_pages_updated_at
    BEFORE UPDATE ON seo_pages
    FOR EACH ROW
    EXECUTE FUNCTION update_seo_updated_at();

DROP TRIGGER IF EXISTS trigger_seo_settings_updated_at ON seo_settings;
CREATE TRIGGER trigger_seo_settings_updated_at
    BEFORE UPDATE ON seo_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_seo_updated_at();

DROP TRIGGER IF EXISTS trigger_seo_ai_crawlers_updated_at ON seo_ai_crawlers;
CREATE TRIGGER trigger_seo_ai_crawlers_updated_at
    BEFORE UPDATE ON seo_ai_crawlers
    FOR EACH ROW
    EXECUTE FUNCTION update_seo_updated_at();

DROP TRIGGER IF EXISTS trigger_seo_redirects_updated_at ON seo_redirects;
CREATE TRIGGER trigger_seo_redirects_updated_at
    BEFORE UPDATE ON seo_redirects
    FOR EACH ROW
    EXECUTE FUNCTION update_seo_updated_at();

-- ============================================================
-- DONE
-- ============================================================

COMMENT ON TABLE seo_pages IS 'SEO settings per page including meta tags, OG tags, and sitemap configuration';
COMMENT ON TABLE seo_settings IS 'Global SEO settings including robots.txt and llms.txt content';
COMMENT ON TABLE seo_ai_crawlers IS 'AI crawler management - allow/block specific AI bots';
COMMENT ON TABLE seo_redirects IS 'URL redirects management';
COMMENT ON TABLE seo_audit_log IS 'Audit log for all SEO changes';
