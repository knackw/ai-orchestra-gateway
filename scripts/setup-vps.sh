#!/bin/bash
# =============================================================================
# IONOS VPS Setup Script
# Führen Sie dieses Script auf Ihrem frischen VPS aus
# =============================================================================

set -e

echo "================================================"
echo "  AI Orchestra Gateway - VPS Setup"
echo "================================================"

# Farben für Output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# -----------------------------------------------------------------------------
# 1. System Update
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[1/7] System wird aktualisiert...${NC}"
apt update && apt upgrade -y

# -----------------------------------------------------------------------------
# 2. Benötigte Pakete installieren
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[2/7] Benötigte Pakete werden installiert...${NC}"
apt install -y \
    curl \
    wget \
    git \
    htop \
    ufw \
    fail2ban \
    unattended-upgrades

# -----------------------------------------------------------------------------
# 3. Docker installieren
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[3/7] Docker wird installiert...${NC}"
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com | sh
    systemctl enable docker
    systemctl start docker
else
    echo "Docker ist bereits installiert."
fi

# Docker Compose Plugin
apt install -y docker-compose-plugin

# -----------------------------------------------------------------------------
# 4. Firewall konfigurieren
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[4/7] Firewall wird konfiguriert...${NC}"
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow http
ufw allow https
ufw --force enable

echo -e "${GREEN}Firewall Status:${NC}"
ufw status

# -----------------------------------------------------------------------------
# 5. Fail2Ban konfigurieren
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[5/7] Fail2Ban wird konfiguriert...${NC}"
systemctl enable fail2ban
systemctl start fail2ban

# -----------------------------------------------------------------------------
# 6. Automatische Security Updates aktivieren
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[6/7] Automatische Updates werden aktiviert...${NC}"
dpkg-reconfigure -plow unattended-upgrades

# -----------------------------------------------------------------------------
# 7. Docker Network erstellen
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[7/7] Docker Network wird erstellt...${NC}"
docker network create web 2>/dev/null || echo "Network 'web' existiert bereits."

# -----------------------------------------------------------------------------
# Abschluss
# -----------------------------------------------------------------------------
echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}  Setup abgeschlossen!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo "Nächste Schritte:"
echo ""
echo "Option A: Coolify installieren (empfohlen)"
echo "  curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash"
echo ""
echo "Option B: Manuelles Deployment"
echo "  1. mkdir -p /opt/ai-orchestra-gateway"
echo "  2. cd /opt/ai-orchestra-gateway"
echo "  3. git clone https://github.com/IHR_USER/ai-orchestra-gateway.git ."
echo "  4. cp .env.production.example .env.production"
echo "  5. nano .env.production  # Werte eintragen"
echo "  6. docker compose -f docker-compose.prod.yml up -d"
echo ""
echo "Nützliche Befehle:"
echo "  docker ps                          # Container anzeigen"
echo "  docker compose logs -f             # Logs anzeigen"
echo "  htop                               # Ressourcen-Monitor"
echo ""
