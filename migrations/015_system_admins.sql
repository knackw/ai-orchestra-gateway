-- Migration 015: Add System Administrators
-- Creates a system_admins table for platform-wide admin access
-- Separate from tenant-based RBAC (user_roles)

-- Create system_admins table
CREATE TABLE IF NOT EXISTS system_admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,  -- References auth.users(id)
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(50) NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
    is_active BOOLEAN DEFAULT TRUE,
    granted_by UUID,  -- Who granted admin access
    granted_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for fast lookup
CREATE INDEX IF NOT EXISTS idx_system_admins_user_id ON system_admins(user_id);
CREATE INDEX IF NOT EXISTS idx_system_admins_email ON system_admins(email);

-- Enable RLS
ALTER TABLE system_admins ENABLE ROW LEVEL SECURITY;

-- Only service_role can manage system_admins
CREATE POLICY "system_admins_service_role_only" ON system_admins
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Function to check if user is system admin
CREATE OR REPLACE FUNCTION is_system_admin(p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM system_admins
        WHERE user_id = p_user_id
          AND is_active = TRUE
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get system admin role
CREATE OR REPLACE FUNCTION get_system_admin_role(p_user_id UUID)
RETURNS VARCHAR AS $$
DECLARE
    v_role VARCHAR;
BEGIN
    SELECT role INTO v_role
    FROM system_admins
    WHERE user_id = p_user_id
      AND is_active = TRUE;

    RETURN v_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_system_admins_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS system_admins_updated_at ON system_admins;
CREATE TRIGGER system_admins_updated_at
    BEFORE UPDATE ON system_admins
    FOR EACH ROW
    EXECUTE FUNCTION update_system_admins_updated_at();

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON system_admins TO service_role;
GRANT EXECUTE ON FUNCTION is_system_admin TO service_role;
GRANT EXECUTE ON FUNCTION get_system_admin_role TO service_role;
