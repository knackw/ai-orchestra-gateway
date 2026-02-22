#!/bin/bash
# =============================================================================
# KI Hub (AI Legal Ops) - VPS Local Deployment Script
# =============================================================================
# Run this script directly ON the VPS to manage the deployment
#
# Usage (on VPS):
#   ./scripts/deploy-vps.sh [--build] [--restart] [--logs]
#
# Prerequisites:
#   - Docker and Docker Compose installed
#   - .env file configured
#   - This script runs locally on the VPS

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

check_requirements() {
    print_status "Checking requirements..."

    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed"
        exit 1
    fi

    if ! docker compose version &> /dev/null; then
        print_error "Docker Compose plugin is not installed"
        exit 1
    fi

    if [ ! -f ".env" ]; then
        if [ -f ".env.example" ]; then
            print_warning ".env file not found. Copying from .env.example..."
            cp .env.example .env
            print_warning "Please edit .env with your production values!"
        else
            print_error ".env file not found. Create it from .env.example"
            exit 1
        fi
    fi

    print_status "All requirements met ✅"
}

build_images() {
    print_status "Building Docker images..."
    docker compose -f docker-compose.prod.yml build --no-cache
    print_status "Build complete ✅"
}

start_services() {
    print_status "Starting services..."
    docker compose -f docker-compose.prod.yml up -d
    print_status "Services started ✅"
}

restart_services() {
    print_status "Restarting services..."
    docker compose -f docker-compose.prod.yml restart
    print_status "Services restarted ✅"
}

stop_services() {
    print_status "Stopping services..."
    docker compose -f docker-compose.prod.yml down
    print_status "Services stopped ✅"
}

show_logs() {
    SERVICE="${2:-}"
    if [ -n "$SERVICE" ]; then
        print_status "Showing $SERVICE logs (Ctrl+C to exit)..."
        docker compose -f docker-compose.prod.yml logs -f --tail=100 "$SERVICE"
    else
        print_status "Showing all logs (Ctrl+C to exit)..."
        docker compose -f docker-compose.prod.yml logs -f --tail=100
    fi
}

show_status() {
    print_header "Service Status"
    
    echo ""
    echo -e "${YELLOW}📦 Containers${NC}"
    docker compose -f docker-compose.prod.yml ps
    
    echo ""
    echo -e "${YELLOW}🏥 Health Checks${NC}"
    docker compose -f docker-compose.prod.yml exec -T backend curl -sf http://localhost:8000/health 2>/dev/null && echo "Backend:  ✅ Healthy" || echo "Backend:  ❌ Not responding"
    docker compose -f docker-compose.prod.yml exec -T frontend wget -q --spider http://localhost:3000/ 2>/dev/null && echo "Frontend: ✅ Healthy" || echo "Frontend: ❌ Not responding"
    docker compose -f docker-compose.prod.yml exec -T redis redis-cli ping 2>/dev/null && echo "Redis:    ✅ Healthy" || echo "Redis:    ⚠️  Not responding"
    
    echo ""
    echo -e "${YELLOW}💾 Disk Usage${NC}"
    df -h | grep -E "^/dev|Filesystem"
    
    echo ""
    echo -e "${YELLOW}🧠 Memory Usage${NC}"
    free -h
    
    echo ""
    echo -e "${YELLOW}🐳 Docker Disk Usage${NC}"
    docker system df
}

setup_ssl_letsencrypt() {
    print_header "SSL Certificate Setup"

    if [ -z "$1" ]; then
        print_error "Domain required. Usage: $0 --ssl-setup your-domain.de"
        exit 1
    fi

    DOMAIN=$1

    # Install certbot if needed
    if ! command -v certbot &> /dev/null; then
        print_status "Installing certbot..."
        apt-get update && apt-get install -y certbot
    fi

    # Stop traefik temporarily
    print_status "Stopping Traefik for certificate generation..."
    docker compose -f docker-compose.prod.yml stop traefik || true

    # Get certificate
    print_status "Obtaining SSL certificate for $DOMAIN..."
    certbot certonly --standalone -d "$DOMAIN" -d "www.$DOMAIN" -d "api.$DOMAIN" \
        --agree-tos --non-interactive --email admin@$DOMAIN

    # Restart traefik
    print_status "Restarting Traefik..."
    docker compose -f docker-compose.prod.yml up -d traefik

    print_status "SSL certificates installed for $DOMAIN ✅"
}

cleanup_docker() {
    print_header "Docker Cleanup"
    
    echo -e "${YELLOW}⚠️  This will remove:${NC}"
    echo "   - All stopped containers"
    echo "   - All unused networks"
    echo "   - All dangling images"
    echo "   - All build cache"
    echo ""
    read -p "Are you sure? [y/N] " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker system prune -af
        print_status "Cleanup complete ✅"
        docker system df
    else
        print_warning "Cancelled"
    fi
}

update_containers() {
    print_header "Update Containers"
    
    print_status "Pulling latest changes..."
    git pull origin main || print_warning "Git pull failed (not a git repo?)"
    
    print_status "Rebuilding containers..."
    docker compose -f docker-compose.prod.yml build
    
    print_status "Restarting with new containers..."
    docker compose -f docker-compose.prod.yml up -d --force-recreate
    
    print_status "Update complete ✅"
    docker compose -f docker-compose.prod.yml ps
}

show_help() {
    echo -e "${CYAN}KI Hub (AI Legal Ops) - VPS Deployment${NC}"
    echo ""
    echo "Usage: $0 [option]"
    echo ""
    echo -e "${YELLOW}Deployment:${NC}"
    echo "  (default)        Start services"
    echo "  --build          Full build and start"
    echo "  --restart        Restart all services"
    echo "  --stop           Stop all services"
    echo "  --update         Git pull + rebuild + restart"
    echo ""
    echo -e "${YELLOW}Monitoring:${NC}"
    echo "  --logs [SVC]     Show live logs"
    echo "  --status         Show service status"
    echo ""
    echo -e "${YELLOW}Maintenance:${NC}"
    echo "  --ssl-setup DOMAIN   Setup Let's Encrypt SSL"
    echo "  --cleanup            Remove unused Docker resources"
    echo "  --help               Show this help"
    echo ""
    echo -e "${YELLOW}Examples:${NC}"
    echo "  $0                        # Start services"
    echo "  $0 --build                # Full rebuild"
    echo "  $0 --logs backend         # Backend logs only"
    echo "  $0 --ssl-setup kihub.app  # Setup SSL"
}

# =============================================================================
# Main
# =============================================================================

case "${1:-}" in
    --build)
        print_header "Full Build & Deploy"
        check_requirements
        stop_services 2>/dev/null || true
        build_images
        start_services
        echo ""
        show_status
        ;;
    --restart)
        restart_services
        ;;
    --stop)
        stop_services
        ;;
    --logs)
        show_logs "$@"
        ;;
    --status)
        show_status
        ;;
    --ssl-setup)
        setup_ssl_letsencrypt "$2"
        ;;
    --cleanup)
        cleanup_docker
        ;;
    --update)
        update_containers
        ;;
    --help|-h)
        show_help
        ;;
    *)
        print_header "Starting Services"
        check_requirements
        start_services
        echo ""
        show_status
        ;;
esac
