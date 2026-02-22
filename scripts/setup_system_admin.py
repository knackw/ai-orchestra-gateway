#!/usr/bin/env python3
"""
Setup system admin table and add admin user.
"""
import psycopg2
from supabase import create_client

# Supabase credentials (from env)
import os
SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://your-project.supabase.co")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "your-service-role-key")
DIRECT_URL = os.environ.get("SUPABASE_DIRECT_URL", "postgresql://user:pass@host:5432/postgres")

def run_migration():
    """Run the system_admins migration."""
    print("Running migration 015_system_admins.sql...")

    conn = psycopg2.connect(DIRECT_URL)
    conn.autocommit = True
    cursor = conn.cursor()

    migration_sql = """
    -- Create system_admins table
    CREATE TABLE IF NOT EXISTS system_admins (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        role VARCHAR(50) NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
        is_active BOOLEAN DEFAULT TRUE,
        granted_by UUID,
        granted_at TIMESTAMPTZ DEFAULT NOW(),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Create index for fast lookup
    CREATE INDEX IF NOT EXISTS idx_system_admins_user_id ON system_admins(user_id);
    CREATE INDEX IF NOT EXISTS idx_system_admins_email ON system_admins(email);

    -- Enable RLS
    ALTER TABLE system_admins ENABLE ROW LEVEL SECURITY;

    -- Only service_role can manage system_admins (drop first if exists)
    DROP POLICY IF EXISTS "system_admins_service_role_only" ON system_admins;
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

    -- Grant permissions
    GRANT SELECT, INSERT, UPDATE, DELETE ON system_admins TO service_role;
    GRANT EXECUTE ON FUNCTION is_system_admin TO service_role;
    GRANT EXECUTE ON FUNCTION get_system_admin_role TO service_role;
    """

    cursor.execute(migration_sql)
    print("Migration executed successfully!")

    cursor.close()
    conn.close()

def add_admin_user():
    """Add admin user via Supabase API."""
    admin_email = "harald.schwankl@gmx.de"
    print(f"\nLooking up user: {admin_email}")

    supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

    # Get user from auth.users
    users_response = supabase.auth.admin.list_users()
    user = None
    for u in users_response:
        if hasattr(u, 'email') and u.email == admin_email:
            user = u
            break

    if not user:
        print(f"User {admin_email} not found in auth.users")
        return

    print(f"Found user: {user.id} ({user.email})")

    # Insert into system_admins via direct connection
    print("\nAdding user to system_admins...")
    conn = psycopg2.connect(DIRECT_URL)
    conn.autocommit = True
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO system_admins (user_id, email, role, is_active)
        VALUES (%s, %s, 'admin', TRUE)
        ON CONFLICT (user_id) DO UPDATE SET
            email = EXCLUDED.email,
            role = 'admin',
            is_active = TRUE,
            updated_at = NOW()
        RETURNING id, user_id, email, role;
    """, (str(user.id), admin_email))

    result = cursor.fetchone()
    print(f"Admin added successfully: id={result[0]}, user_id={result[1]}, email={result[2]}, role={result[3]}")

    cursor.close()
    conn.close()

if __name__ == "__main__":
    run_migration()
    add_admin_user()
