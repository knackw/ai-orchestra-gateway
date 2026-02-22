#!/usr/bin/env python3
"""
Set admin role via Supabase Auth app_metadata.
This is the standard Supabase approach for roles.
"""
from supabase import create_client

# Supabase credentials (from env)
import os
SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://your-project.supabase.co")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "your-service-role-key")

def main():
    admin_email = "harald.schwankl@gmx.de"
    print(f"Looking up user: {admin_email}")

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
    print(f"Current app_metadata: {user.app_metadata}")
    print(f"Current user_metadata: {user.user_metadata}")

    # Update app_metadata with admin role
    print("\nSetting admin role in app_metadata...")
    result = supabase.auth.admin.update_user_by_id(
        str(user.id),
        {"app_metadata": {"role": "admin"}}
    )

    print(f"Updated user app_metadata: {result.user.app_metadata}")
    print("\nAdmin role set successfully!")

if __name__ == "__main__":
    main()
