"""
Script to run SQL migrations directly on Supabase PostgreSQL.

IMPORTANT: This script uses DSN key=value format instead of URL format
because psycopg2 has issues parsing usernames with dots (like postgres.xxx)
in postgresql:// URLs. The URL format causes the username to be truncated
at the dot, resulting in authentication failures.

Usage:
    python run_migration_direct.py <migration_file>

Environment variables required in .env:
    DB_HOST - Database host (e.g., aws-1-eu-west-1.pooler.supabase.com)
    DB_PORT - Database port (default: 5432)
    DB_NAME - Database name (default: postgres)
    DB_USER - Database user (e.g., postgres.mgkuglsdldjaerzbkpsv)
    DB_PASSWORD - Database password

    OR (legacy, but may not work with dots in username):
    DIRECT_URL - Full connection URL
"""
import os
import sys
import psycopg2
from urllib.parse import urlparse, unquote
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


def parse_db_url(url: str) -> dict:
    """Parse a postgresql:// URL into connection parameters."""
    parsed = urlparse(url)
    return {
        'host': parsed.hostname,
        'port': parsed.port or 5432,
        'database': parsed.path.lstrip('/') or 'postgres',
        'user': unquote(parsed.username) if parsed.username else None,
        'password': unquote(parsed.password) if parsed.password else None,
    }


def get_connection_params() -> dict:
    """Get database connection parameters from environment variables."""
    # First try individual env vars (preferred method)
    if os.getenv("DB_HOST"):
        return {
            'host': os.getenv("DB_HOST"),
            'port': int(os.getenv("DB_PORT", "5432")),
            'database': os.getenv("DB_NAME", "postgres"),
            'user': os.getenv("DB_USER"),
            'password': os.getenv("DB_PASSWORD"),
        }

    # Fall back to parsing DIRECT_URL
    db_url = os.getenv("DIRECT_URL")
    if db_url:
        return parse_db_url(db_url)

    return None


def run_migration(migration_file):
    """Run a SQL migration file on Supabase."""

    # Get database connection parameters
    params = get_connection_params()

    if not params or not params.get('host'):
        print("ERROR: Database configuration not found in .env")
        print("Please set either DB_HOST/DB_USER/DB_PASSWORD or DIRECT_URL")
        sys.exit(1)

    # Read migration file
    try:
        with open(migration_file, 'r') as f:
            sql = f.read()
    except FileNotFoundError:
        print(f"ERROR: Migration file not found: {migration_file}")
        sys.exit(1)

    # Build DSN string (key=value format works better with special characters)
    # This format properly handles usernames with dots (e.g., postgres.projectref)
    dsn = f"host={params['host']} port={params['port']} dbname={params['database']} user={params['user']} password={params['password']}"

    # Connect to database
    print(f"Connecting to Supabase ({params['host']})...")
    try:
        conn = psycopg2.connect(dsn)
        conn.autocommit = True
        cursor = conn.cursor()
        
        print(f"Running migration: {migration_file}")
        cursor.execute(sql)
        
        print("✅ Migration executed successfully!")
        
        # Test the function
        print("\nTesting deduct_credits function...")
        cursor.execute("SELECT routine_name FROM information_schema.routines WHERE routine_name = 'deduct_credits' AND routine_schema = 'public';")
        result = cursor.fetchone()
        
        if result:
            print(f"✅ Function 'deduct_credits' exists in database")
        else:
            print("⚠️  Function not found - check migration")
        
        cursor.close()
        conn.close()
        
    except psycopg2.Error as e:
        print(f"❌ Database error: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python run_migration_direct.py <migration_file>")
        sys.exit(1)
    
    migration_file = sys.argv[1]
    run_migration(migration_file)
