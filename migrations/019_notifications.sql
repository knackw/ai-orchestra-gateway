-- =====================================================
-- Migration: 019_notifications.sql
-- Description: Notification system for Marketing Suite
-- Date: 2025-12-11
-- =====================================================

-- =====================================================
-- 1. Notification Templates
-- =====================================================
CREATE TABLE IF NOT EXISTS notification_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('email', 'in_app', 'both')),
    subject VARCHAR(255),
    body_template TEXT NOT NULL,
    variables JSONB, -- Available template variables
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. User Notifications
-- =====================================================
CREATE TABLE IF NOT EXISTS user_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'post_published',
        'post_failed',
        'token_expiring',
        'seo_warning',
        'weekly_report',
        'system',
        'billing',
        'security'
    )),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}'::jsonb,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 3. Notification Preferences
-- =====================================================
CREATE TABLE IF NOT EXISTS notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL,
    email_enabled BOOLEAN DEFAULT true,
    in_app_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, notification_type)
);

-- =====================================================
-- 4. Indexes for Performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_id ON user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_tenant_id ON user_notifications(tenant_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_is_read ON user_notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_user_notifications_created_at ON user_notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_notifications_type ON user_notifications(type);
CREATE INDEX IF NOT EXISTS idx_notification_preferences_user_id ON notification_preferences(user_id);

-- =====================================================
-- 5. RLS Policies
-- =====================================================

-- Enable RLS
ALTER TABLE notification_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;

-- notification_templates policies
-- Only system admins can manage templates
CREATE POLICY "System admins can view notification templates"
    ON notification_templates FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'system_admin'
        )
    );

CREATE POLICY "System admins can insert notification templates"
    ON notification_templates FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'system_admin'
        )
    );

CREATE POLICY "System admins can update notification templates"
    ON notification_templates FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'system_admin'
        )
    );

CREATE POLICY "System admins can delete notification templates"
    ON notification_templates FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'system_admin'
        )
    );

-- user_notifications policies
-- Users can view their own notifications
CREATE POLICY "Users can view their own notifications"
    ON user_notifications FOR SELECT
    USING (user_id = auth.uid());

-- System can create notifications for any user
CREATE POLICY "System admins can create notifications"
    ON user_notifications FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role IN ('system_admin', 'admin')
        )
        OR user_id = auth.uid()
    );

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update their own notifications"
    ON user_notifications FOR UPDATE
    USING (user_id = auth.uid());

-- Users can delete their own notifications
CREATE POLICY "Users can delete their own notifications"
    ON user_notifications FOR DELETE
    USING (user_id = auth.uid());

-- notification_preferences policies
-- Users can view their own preferences
CREATE POLICY "Users can view their own notification preferences"
    ON notification_preferences FOR SELECT
    USING (user_id = auth.uid());

-- Users can insert their own preferences
CREATE POLICY "Users can insert their own notification preferences"
    ON notification_preferences FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- Users can update their own preferences
CREATE POLICY "Users can update their own notification preferences"
    ON notification_preferences FOR UPDATE
    USING (user_id = auth.uid());

-- Users can delete their own preferences
CREATE POLICY "Users can delete their own notification preferences"
    ON notification_preferences FOR DELETE
    USING (user_id = auth.uid());

-- =====================================================
-- 6. Triggers for updated_at
-- =====================================================

-- Trigger function for updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to notification_templates
CREATE TRIGGER update_notification_templates_updated_at
    BEFORE UPDATE ON notification_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to notification_preferences
CREATE TRIGGER update_notification_preferences_updated_at
    BEFORE UPDATE ON notification_preferences
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 7. Default Notification Templates
-- =====================================================

INSERT INTO notification_templates (name, type, subject, body_template, variables, is_active) VALUES
('post_published', 'both', 'Beitrag erfolgreich veröffentlicht',
 'Ihr Beitrag "{{post_title}}" wurde erfolgreich auf {{platform}} veröffentlicht.',
 '{"post_title": "string", "platform": "string", "post_url": "string"}'::jsonb,
 true),

('post_failed', 'both', 'Fehler beim Veröffentlichen',
 'Der Beitrag "{{post_title}}" konnte nicht auf {{platform}} veröffentlicht werden. Grund: {{error_message}}',
 '{"post_title": "string", "platform": "string", "error_message": "string"}'::jsonb,
 true),

('token_expiring', 'both', 'API-Token läuft bald ab',
 'Ihr {{platform}} API-Token läuft in {{days}} Tagen ab. Bitte erneuern Sie den Token.',
 '{"platform": "string", "days": "number", "expiry_date": "string"}'::jsonb,
 true),

('seo_warning', 'in_app', 'SEO-Warnung',
 'Beitrag "{{post_title}}": {{warning_message}}',
 '{"post_title": "string", "warning_message": "string"}'::jsonb,
 true),

('weekly_report', 'email', 'Wöchentlicher Bericht',
 'In dieser Woche: {{posts_count}} Beiträge veröffentlicht, {{total_views}} Aufrufe.',
 '{"posts_count": "number", "total_views": "number", "week_start": "string", "week_end": "string"}'::jsonb,
 true);

-- =====================================================
-- 8. Default Notification Preferences
-- =====================================================

-- Function to create default preferences for new users
CREATE OR REPLACE FUNCTION create_default_notification_preferences()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert default preferences for all notification types
    INSERT INTO notification_preferences (user_id, notification_type, email_enabled, in_app_enabled)
    VALUES
        (NEW.id, 'post_published', true, true),
        (NEW.id, 'post_failed', true, true),
        (NEW.id, 'token_expiring', true, true),
        (NEW.id, 'seo_warning', false, true),
        (NEW.id, 'weekly_report', true, false),
        (NEW.id, 'system', true, true),
        (NEW.id, 'billing', true, true),
        (NEW.id, 'security', true, true)
    ON CONFLICT (user_id, notification_type) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create default preferences when a new user is created
CREATE TRIGGER create_user_notification_preferences
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION create_default_notification_preferences();

-- =====================================================
-- 9. Helper Functions
-- =====================================================

-- Function to get unread notification count
CREATE OR REPLACE FUNCTION get_unread_notification_count(p_user_id UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*)::INTEGER
        FROM user_notifications
        WHERE user_id = p_user_id
        AND is_read = false
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark all notifications as read
CREATE OR REPLACE FUNCTION mark_all_notifications_read(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    affected_rows INTEGER;
BEGIN
    UPDATE user_notifications
    SET is_read = true, read_at = NOW()
    WHERE user_id = p_user_id
    AND is_read = false;

    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    RETURN affected_rows;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 10. Comments
-- =====================================================

COMMENT ON TABLE notification_templates IS 'Templates for system notifications';
COMMENT ON TABLE user_notifications IS 'User notifications (in-app and email)';
COMMENT ON TABLE notification_preferences IS 'User preferences for notification delivery';
COMMENT ON FUNCTION get_unread_notification_count IS 'Returns count of unread notifications for a user';
COMMENT ON FUNCTION mark_all_notifications_read IS 'Marks all notifications as read for a user and returns count of affected rows';
