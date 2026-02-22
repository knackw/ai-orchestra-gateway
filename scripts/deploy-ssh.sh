#!/bin/bash
# =============================================================================
# KI Hub (AI Legal Ops) - SSH Remote Deployment Script
# =============================================================================
# Deploys the application to a remote VPS via SSH
#
# Usage:
#   ./scripts/deploy-ssh.sh                    # Deploy to configured server
#   ./scripts/deploy-ssh.sh --setup            # Initial server setup
#   ./scripts/deploy-ssh.sh --logs             # View remote logs
#   ./scripts/deploy-ssh.sh --status           # Check remote status
#
# Configuration:
#   Set environment variables or create .env.deploy file:
#   - DEPLOY_HOST: VPS hostname or IP
#   - DEPLOY_USER: SSH username (default: root)
#   - DEPLOY_PATH: Remote path (default: /opt/kihub)

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

# =============================================================================
# Load Configuration
# =============================================================================

# Load from .env.deploy if exists
if [ -f ".env.deploy" ]; then
    source .env.deploy
fi

# Defaults
DEPLOY_USER="${DEPLOY_USER:-root}"
DEPLOY_PORT="${DEPLOY_PORT:-22}"
DEPLOY_PATH="${DEPLOY_PATH:-/opt/kihub}"
DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"
DEPLOY_DOMAIN="${DEPLOY_DOMAIN:-kihub.app}"

# SSH options
SSH_OPTS="-o StrictHostKeyChecking=accept-new -o ConnectTimeout=10 -p $DEPLOY_PORT"
if [ -n "$DEPLOY_KEY" ]; then
    SSH_OPTS="$SSH_OPTS -i $DEPLOY_KEY"
fi

# =============================================================================
# Functions
# =============================================================================

print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${CYAN}  🚀 KI Hub - $1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

check_config() {
    if [ -z "$DEPLOY_HOST" ]; then
        print_error "DEPLOY_HOST not set!"
        echo ""
        echo "Configure deployment in .env.deploy:"
        echo "  DEPLOY_HOST=your-vps-ip-or-hostname"
        echo "  DEPLOY_USER=root"
        echo "  DEPLOY_PATH=/opt/kihub"
        echo "  DEPLOY_KEY=~/.ssh/id_rsa  # optional"
        echo ""
        exit 1
    fi
    print_status "Target: $DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH"
}

ssh_cmd() {
    ssh $SSH_OPTS "$DEPLOY_USER@$DEPLOY_HOST" "$@"
}

scp_cmd() {
    scp $SSH_OPTS "$@"
}

# =============================================================================
# Commands
# =============================================================================

cmd_setup() {
    print_header "Initial Server Setup"
    check_config

    print_status "Connecting to $DEPLOY_HOST..."

    ssh_cmd bash << 'REMOTE_SCRIPT'
set -e

echo "🔧 Updating system packages..."
apt-get update
apt-get upgrade -y

echo "🐳 Installing Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com | sh
    systemctl enable docker
    systemctl start docker
fi

echo "📦 Installing Docker Compose plugin..."
if ! docker compose version &> /dev/null; then
    apt-get install -y docker-compose-plugin
fi

echo "🔐 Installing certbot for SSL..."
if ! command -v certbot &> /dev/null; then
    apt-get install -y certbot
fi

echo "📁 Creating project directory..."
mkdir -p /opt/kihub
mkdir -p /opt/kihub/data

echo "🧹 Installing useful tools..."
apt-get install -y htop curl wget git rsync

echo ""
echo "✅ Server setup complete!"
docker --version
docker compose version
REMOTE_SCRIPT

    print_status "Server setup complete!"
    echo ""
    echo "Next steps:"
    echo "  1. Run: ./scripts/deploy-ssh.sh --sync"
    echo "  2. Configure .env on server: ssh $DEPLOY_USER@$DEPLOY_HOST nano $DEPLOY_PATH/.env"
    echo "  3. Setup SSL: ./scripts/deploy-ssh.sh --ssl $DEPLOY_DOMAIN"
    echo "  4. Deploy: ./scripts/deploy-ssh.sh"
}

cmd_sync() {
    print_header "Syncing Files to Server"
    check_config

    print_status "Syncing project files to $DEPLOY_HOST:$DEPLOY_PATH..."

    # Files to exclude from sync
    EXCLUDES=(
        ".git"
        ".github"
        "node_modules"
        "frontend/node_modules"
        "frontend/.next"
        "venv"
        "__pycache__"
        "*.pyc"
        ".env.local"
        ".env.cloud"
        "*.log"
        "coverage"
        ".pytest_cache"
        "htmlcov"
        ".coverage"
        "test-results"
        ".mypy_cache"
        "*.egg-info"
        ".ruff_cache"
        ".idea"
        ".vscode"
        "*.sqlite"
        "temp/*"
    )

    EXCLUDE_ARGS=""
    for exc in "${EXCLUDES[@]}"; do
        EXCLUDE_ARGS="$EXCLUDE_ARGS --exclude=$exc"
    done

    rsync -avz --progress $EXCLUDE_ARGS \
        -e "ssh $SSH_OPTS" \
        "$PROJECT_DIR/" \
        "$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH/"

    print_status "Sync complete!"
}

cmd_deploy() {
    print_header "Full Deployment"
    check_config

    # Sync files first
    cmd_sync

    print_status "Building and starting containers..."

    ssh_cmd bash << REMOTE_SCRIPT
set -e
cd $DEPLOY_PATH

# Check .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found!"
    if [ -f ".env.example" ]; then
        echo "Creating .env from .env.example..."
        cp .env.example .env
        echo "Please configure .env with your production keys!"
    else
        echo "ERROR: No .env.example found. Cannot proceed."
        exit 1
    fi
fi

# Build Docker images
echo "🔨 Building Docker images..."
docker compose -f docker-compose.prod.yml build --no-cache

# Stop old containers
echo "🛑 Stopping old containers..."
docker compose -f docker-compose.prod.yml down --remove-orphans || true

# Start new containers
echo "🚀 Starting services..."
docker compose -f docker-compose.prod.yml up -d

# Wait for services
echo "⏳ Waiting for services to start..."
sleep 15

# Show status
echo ""
echo "📊 Service status:"
docker compose -f docker-compose.prod.yml ps

echo ""
echo "🏥 Health checks:"
docker compose -f docker-compose.prod.yml exec -T backend curl -sf http://localhost:8000/health && echo "Backend: ✅ OK" || echo "Backend: ❌ FAILED"
docker compose -f docker-compose.prod.yml exec -T frontend wget -q --spider http://localhost:3000/ && echo "Frontend: ✅ OK" || echo "Frontend: ❌ FAILED"
REMOTE_SCRIPT

    print_status "Deployment complete!"
    echo ""
    echo "🌐 Your app should be available at:"
    echo "   https://$DEPLOY_DOMAIN"
    echo "   https://api.$DEPLOY_DOMAIN"
}

cmd_quick_deploy() {
    print_header "Quick Deploy (Sync + Restart)"
    check_config

    print_status "Syncing and restarting on server..."

    # Sync files
    cmd_sync

    ssh_cmd bash << REMOTE_SCRIPT
set -e
cd $DEPLOY_PATH

echo "🔨 Rebuilding containers..."
docker compose -f docker-compose.prod.yml build

echo "🔄 Restarting services..."
docker compose -f docker-compose.prod.yml up -d --force-recreate

echo ""
echo "✅ Quick deploy complete!"
docker compose -f docker-compose.prod.yml ps
REMOTE_SCRIPT

    print_status "Quick deploy complete!"
}

cmd_logs() {
    print_header "Remote Logs"
    check_config

    SERVICE="${2:-}"
    if [ -n "$SERVICE" ]; then
        print_status "Streaming $SERVICE logs from $DEPLOY_HOST (Ctrl+C to exit)..."
        ssh_cmd "cd $DEPLOY_PATH && docker compose -f docker-compose.prod.yml logs -f --tail=100 $SERVICE"
    else
        print_status "Streaming all logs from $DEPLOY_HOST (Ctrl+C to exit)..."
        ssh_cmd "cd $DEPLOY_PATH && docker compose -f docker-compose.prod.yml logs -f --tail=100"
    fi
}

cmd_status() {
    print_header "Remote Status"
    check_config

    ssh_cmd bash << REMOTE_SCRIPT
cd $DEPLOY_PATH 2>/dev/null || { echo "❌ Project not deployed yet"; exit 1; }

echo "📦 Docker Containers"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
docker compose -f docker-compose.prod.yml ps

echo ""
echo "💾 Disk Usage"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
df -h | grep -E "^/dev|Filesystem"

echo ""
echo "🧠 Memory Usage"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
free -h

echo ""
echo "🏥 Health Checks"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
docker compose -f docker-compose.prod.yml exec -T backend curl -sf http://localhost:8000/health 2>/dev/null && echo "Backend:  ✅ Healthy" || echo "Backend:  ❌ Not responding"
docker compose -f docker-compose.prod.yml exec -T frontend wget -q --spider http://localhost:3000/ 2>/dev/null && echo "Frontend: ✅ Healthy" || echo "Frontend: ❌ Not responding"
docker compose -f docker-compose.prod.yml exec -T redis redis-cli ping 2>/dev/null && echo "Redis:    ✅ Healthy" || echo "Redis:    ⚠️  Not responding"

echo ""
echo "📝 Recent Logs (last 10 lines)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
docker compose -f docker-compose.prod.yml logs --tail=10 2>/dev/null || echo "No logs available"
REMOTE_SCRIPT
}

cmd_restart() {
    print_header "Restarting Services"
    check_config

    SERVICE="${2:-}"
    if [ -n "$SERVICE" ]; then
        print_status "Restarting $SERVICE on $DEPLOY_HOST..."
        ssh_cmd "cd $DEPLOY_PATH && docker compose -f docker-compose.prod.yml restart $SERVICE"
    else
        print_status "Restarting all services on $DEPLOY_HOST..."
        ssh_cmd "cd $DEPLOY_PATH && docker compose -f docker-compose.prod.yml restart"
    fi
    print_status "Restart complete!"
}

cmd_stop() {
    print_header "Stopping Services"
    check_config

    print_status "Stopping containers on $DEPLOY_HOST..."
    ssh_cmd "cd $DEPLOY_PATH && docker compose -f docker-compose.prod.yml down"
    print_status "Services stopped!"
}

cmd_shell() {
    print_header "Remote Shell"
    check_config

    print_status "Connecting to $DEPLOY_HOST..."
    ssh $SSH_OPTS -t "$DEPLOY_USER@$DEPLOY_HOST" "cd $DEPLOY_PATH && bash"
}

cmd_ssl() {
    print_header "SSL Certificate Setup"
    check_config

    DOMAIN="${2:-$DEPLOY_DOMAIN}"
    if [ -z "$DOMAIN" ]; then
        print_error "Domain required!"
        echo "Usage: $0 --ssl your-domain.de"
        exit 1
    fi

    print_status "Setting up SSL for $DOMAIN..."

    ssh_cmd bash << REMOTE_SCRIPT
set -e
cd $DEPLOY_PATH

# Stop traefik temporarily for standalone verification
echo "🛑 Stopping Traefik..."
docker compose -f docker-compose.prod.yml stop traefik 2>/dev/null || true

# Get certificate for main domain
echo "🔐 Obtaining SSL certificate for $DOMAIN..."
certbot certonly --standalone -d $DOMAIN -d www.$DOMAIN --agree-tos --non-interactive --email admin@$DOMAIN || {
    echo "⚠️  Failed for www.$DOMAIN, trying without..."
    certbot certonly --standalone -d $DOMAIN --agree-tos --non-interactive --email admin@$DOMAIN
}

# Get certificate for API subdomain
echo "🔐 Obtaining SSL certificate for api.$DOMAIN..."
certbot certonly --standalone -d api.$DOMAIN --agree-tos --non-interactive --email admin@$DOMAIN || true

# Restart traefik
echo "🚀 Restarting Traefik..."
docker compose -f docker-compose.prod.yml up -d traefik

echo ""
echo "✅ SSL certificates installed!"
certbot certificates
REMOTE_SCRIPT

    print_status "SSL setup complete!"
}

cmd_backup() {
    print_header "Database Backup"
    check_config

    BACKUP_FILE="backup_kihub_$(date +%Y%m%d_%H%M%S).sql"
    print_status "Creating backup: $BACKUP_FILE"

    ssh_cmd bash << REMOTE_SCRIPT
cd $DEPLOY_PATH
# If using local PostgreSQL:
# docker compose -f docker-compose.prod.yml exec -T postgres pg_dump -U postgres > /tmp/$BACKUP_FILE
echo "Note: KI Hub uses Supabase (remote). No local backup needed."
echo "For Supabase backup, use the Supabase Dashboard."
REMOTE_SCRIPT
}

cmd_cleanup() {
    print_header "Docker Cleanup"
    check_config

    print_status "Cleaning up Docker resources on $DEPLOY_HOST..."

    ssh_cmd bash << 'REMOTE_SCRIPT'
echo "🧹 Removing unused Docker resources..."
docker system prune -af --volumes
echo "✅ Cleanup complete!"
docker system df
REMOTE_SCRIPT
}

cmd_update() {
    print_header "Update Containers"
    check_config

    print_status "Pulling and updating containers..."

    ssh_cmd bash << REMOTE_SCRIPT
set -e
cd $DEPLOY_PATH

echo "📥 Pulling latest images..."
docker compose -f docker-compose.prod.yml pull

echo "🔄 Updating containers..."
docker compose -f docker-compose.prod.yml up -d --force-recreate

echo "✅ Update complete!"
docker compose -f docker-compose.prod.yml ps
REMOTE_SCRIPT

    print_status "Update complete!"
}

show_help() {
    echo -e "${CYAN}KI Hub (AI Legal Ops) - SSH Deployment${NC}"
    echo ""
    echo "Usage: $0 [command] [options]"
    echo ""
    echo -e "${YELLOW}Deployment Commands:${NC}"
    echo "  (default)        Full deploy (sync + build + start)"
    echo "  --quick          Quick deploy (sync + restart)"
    echo "  --sync           Sync files only (rsync)"
    echo "  --update         Pull and update containers"
    echo ""
    echo -e "${YELLOW}Server Management:${NC}"
    echo "  --setup          Initial server setup (Docker, etc.)"
    echo "  --ssl [DOMAIN]   Setup SSL certificate"
    echo "  --restart [SVC]  Restart containers (optionally specific service)"
    echo "  --stop           Stop containers"
    echo "  --cleanup        Remove unused Docker resources"
    echo ""
    echo -e "${YELLOW}Monitoring:${NC}"
    echo "  --logs [SVC]     View live logs (optionally specific service)"
    echo "  --status         Show server status"
    echo "  --shell          Open SSH shell"
    echo ""
    echo -e "${YELLOW}Maintenance:${NC}"
    echo "  --backup         Create database backup"
    echo "  --help           Show this help"
    echo ""
    echo -e "${YELLOW}Services:${NC}"
    echo "  backend, frontend, traefik, redis"
    echo ""
    echo -e "${YELLOW}Configuration (.env.deploy):${NC}"
    echo "  DEPLOY_HOST=217.154.231.194    # VPS IP"
    echo "  DEPLOY_USER=root               # SSH user"
    echo "  DEPLOY_PATH=/opt/kihub         # Remote path"
    echo "  DEPLOY_DOMAIN=kihub.app        # Domain"
}

# =============================================================================
# Main
# =============================================================================

case "${1:-}" in
    --setup)
        cmd_setup
        ;;
    --sync)
        cmd_sync
        ;;
    --quick)
        cmd_quick_deploy
        ;;
    --update)
        cmd_update
        ;;
    --restart)
        cmd_restart "$@"
        ;;
    --stop)
        cmd_stop
        ;;
    --logs)
        cmd_logs "$@"
        ;;
    --status)
        cmd_status
        ;;
    --shell)
        cmd_shell
        ;;
    --ssl)
        cmd_ssl "$@"
        ;;
    --backup)
        cmd_backup
        ;;
    --cleanup)
        cmd_cleanup
        ;;
    --help|-h)
        show_help
        ;;
    *)
        cmd_deploy
        ;;
esac
