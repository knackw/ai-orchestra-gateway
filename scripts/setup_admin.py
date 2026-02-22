#!/usr/bin/env python3
"""
Setup system admin user and run migration.
"""
import os
from supabase import create_client, Client

# Supabase credentials (from env)
SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://your-project.supabase.co")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "your-service-role-key")

def main():
    # Create Supabase client with service role
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

    # Read and execute migration
    migration_path = os.path.join(os.path.dirname(__file__), '..', 'migrations', '015_system_admins.sql')

    print("Running migration 015_system_admins.sql...")
    with open(migration_path, 'r') as f:
        migration_sql = f.read()

    # Execute migration via RPC (raw SQL)
    try:
        result = supabase.rpc('exec_sql', {'sql': migration_sql}).execute()
        print("Migration executed successfully")
    except Exception as e:
        print(f"Migration might already be applied or error: {e}")
        # Continue anyway - table might already exist

    # Get user by email
    admin_email = "harald.schwankl@gmx.de"
    print(f"\nLooking up user: {admin_email}")

    # Get user from auth.users
    try:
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

        # Insert into system_admins
        print("\nAdding user to system_admins...")
        result = supabase.table('system_admins').upsert({
            'user_id': str(user.id),
            'email': admin_email,
            'role': 'admin',
            'is_active': True
        }, on_conflict='user_id').execute()

        print(f"Admin added successfully: {result.data}")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
