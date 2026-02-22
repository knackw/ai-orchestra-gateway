# VPS Deployment Guide - KI Hub (AI Legal Ops)

> **Lokales SSH-Deployment ohne GitHub Actions**

## 📋 Voraussetzungen

### Lokal (Entwicklung)
- Docker & Docker Compose
- WSL2 / Linux / macOS
- SSH Client
- rsync

### Server (VPS)
- IONOS VPS mit Ubuntu/Debian
- Docker & Docker Compose (wird via `--setup` installiert)
- Öffentliche Domain (kihub.app)

---

## 🚀 Quick Start

```bash
# 1. Konfiguration (einmalig)
cp .env.deploy.example .env.deploy
nano .env.deploy  # SSH-Daten eintragen

# 2. Server vorbereiten (einmalig)
./scripts/deploy-ssh.sh --setup

# 3. Environment auf Server konfigurieren
./scripts/deploy-ssh.sh --shell
cp .env.example .env
nano .env  # Supabase, Stripe, etc. eintragen
exit

# 4. SSL einrichten (einmalig)
./scripts/deploy-ssh.sh --ssl kihub.app

# 5. Deployen!
./scripts/deploy-ssh.sh
```

---

## 📁 Dateistruktur

```
ai-orchestra-gateway/
├── scripts/
│   ├── deploy-ssh.sh      # Remote Deploy via SSH
│   └── deploy-vps.sh      # Lokaler Deploy auf VPS
├── .env.deploy.example    # Template für SSH-Konfiguration
├── .env.deploy            # Deine SSH-Konfiguration (gitignored!)
├── .env.example           # Template für App-Konfiguration
├── Makefile               # Convenience-Commands
├── docker-compose.yml     # Lokale Entwicklung
├── docker-compose.prod.yml # Produktion
└── traefik.yml           # Reverse Proxy Konfiguration
```

---

## 🔧 Commands

### Makefile (empfohlen)

```bash
make help           # Alle Commands anzeigen
make dev            # Lokale Entwicklung starten
make deploy         # Full Production Deploy
make deploy-quick   # Schnell-Deploy (sync + restart)
make deploy-status  # Server-Status prüfen
make deploy-logs    # Logs anzeigen
make deploy-shell   # SSH-Verbindung öffnen
```

### Deploy Script direkt

```bash
# Deployment
./scripts/deploy-ssh.sh              # Full deploy (sync + build + start)
./scripts/deploy-ssh.sh --quick      # Quick deploy (sync + restart)
./scripts/deploy-ssh.sh --sync       # Nur Dateien synchronisieren

# Server Management
./scripts/deploy-ssh.sh --setup      # Initiales Server-Setup
./scripts/deploy-ssh.sh --ssl DOMAIN # SSL Zertifikat einrichten
./scripts/deploy-ssh.sh --restart    # Services neustarten
./scripts/deploy-ssh.sh --stop       # Services stoppen

# Monitoring
./scripts/deploy-ssh.sh --status     # Server-Status
./scripts/deploy-ssh.sh --logs       # Alle Logs
./scripts/deploy-ssh.sh --logs backend  # Nur Backend-Logs
./scripts/deploy-ssh.sh --shell      # SSH-Shell

# Maintenance
./scripts/deploy-ssh.sh --cleanup    # Docker aufräumen
./scripts/deploy-ssh.sh --backup     # Backup erstellen
```

---

## 🔐 Konfiguration

### .env.deploy (SSH-Verbindung)

```bash
DEPLOY_HOST=217.154.231.194
DEPLOY_USER=root
DEPLOY_PORT=22
DEPLOY_PATH=/opt/kihub
DEPLOY_DOMAIN=kihub.app
```

### .env (Produktions-Secrets)

Auf dem Server in `/opt/kihub/.env`:

```bash
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# AI Provider
SCALEWAY_API_KEY=scw-xxx
SCALEWAY_PROJECT_ID=xxx

# Stripe
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Security
SECRET_KEY=xxx
ENVIRONMENT=production
```

---

## 🌐 URLs nach Deployment

| Service | URL |
|---------|-----|
| Frontend | https://kihub.app |
| API | https://api.kihub.app |
| API Docs | https://api.kihub.app/docs |
| Health Check | https://api.kihub.app/health |

---

## 📊 Architektur

```
┌─────────────────────────────────────────────────────────────┐
│                     IONOS VPS (217.154.231.194)             │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐                                           │
│  │   Traefik   │ ← Port 80/443 (SSL via Let's Encrypt)     │
│  │  (Gateway)  │                                           │
│  └──────┬──────┘                                           │
│         │                                                   │
│  ┌──────┼──────────────────────────────────┐               │
│  │      ▼              │                   │               │
│  │  kihub.app     api.kihub.app            │               │
│  │  (Frontend)    (Backend)                │               │
│  │  :3000         :8000                    │               │
│  └─────────────────────┬───────────────────┘               │
│                        │                                   │
│                   ┌────▼────┐                              │
│                   │  Redis  │ (internal)                   │
│                   └─────────┘                              │
└─────────────────────────────────────────────────────────────┘
                         │
            ─────────────┼─────────────
                         ▼
              ┌─────────────────────┐
              │   Supabase (EU)     │
              │   PostgreSQL        │
              └─────────────────────┘
```

---

## 🔧 Troubleshooting

### Build fehlgeschlagen
```bash
./scripts/deploy-ssh.sh --shell
cd /opt/kihub
docker compose -f docker-compose.prod.yml logs
docker compose -f docker-compose.prod.yml build --no-cache
```

### SSL Probleme
```bash
./scripts/deploy-ssh.sh --shell
certbot certificates
certbot renew --dry-run
```

### Disk voll
```bash
./scripts/deploy-ssh.sh --cleanup
```

### Logs ansehen
```bash
./scripts/deploy-ssh.sh --logs         # Alle
./scripts/deploy-ssh.sh --logs backend # Nur Backend
./scripts/deploy-ssh.sh --logs traefik # Nur Traefik
```
