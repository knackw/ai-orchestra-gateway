# kihub.app - Deployment-Anleitung

> **Kein Vercel nötig!** Alles läuft DSGVO-konform auf Ihrem IONOS VPS.

## Architektur

```
┌─────────────────────────────────────────────────────────────────┐
│                    IONOS VPS (217.154.231.194)                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Traefik (:80/:443)                                           │
│   ├── Auto-SSL (Let's Encrypt)                                 │
│   ├── HTTPS Redirect                                           │
│   └── Security Headers                                         │
│                                                                 │
│   kihub-frontend (:3000)  →  https://kihub.app                 │
│   kihub-backend (:8000)   →  https://api.kihub.app             │
│   kihub-redis             →  Caching (intern)                  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│   Externe Services (alle EU/DSGVO-konform):                    │
│   ├── Supabase      → Datenbank (EU)                           │
│   ├── Scaleway      → AI Models (Paris)                        │
│   ├── Sentry        → Monitoring (DE)                          │
│   └── Mailjet       → E-Mail (EU)                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Schritt 1: Domain DNS konfigurieren

Bei Ihrem Domain-Registrar für **kihub.app**:

| Typ | Name | Wert | TTL |
|-----|------|------|-----|
| A | @ | 217.154.231.194 | 3600 |
| A | www | 217.154.231.194 | 3600 |
| A | api | 217.154.231.194 | 3600 |

**E-Mail DNS (für Mailjet):**

| Typ | Name | Wert |
|-----|------|------|
| TXT | @ | `v=spf1 include:spf.mailjet.com ~all` |

---

## Schritt 2: VPS vorbereiten

```bash
# SSH zum VPS
ssh root@217.154.231.194

# System aktualisieren
apt update && apt upgrade -y

# Docker installieren (falls nicht vorhanden)
curl -fsSL https://get.docker.com | sh
apt install -y docker-compose-plugin

# Firewall prüfen (Ports 80, 443 müssen offen sein)
ufw status

# Docker Network erstellen
docker network create web

# Verzeichnis erstellen
mkdir -p /opt/kihub
cd /opt/kihub
```

---

## Schritt 3: Repository klonen

```bash
cd /opt/kihub

# Mit HTTPS
git clone https://github.com/knackw/ai-orchestra-gateway.git .

# Oder mit SSH (empfohlen)
git clone git@github.com:knackw/ai-orchestra-gateway.git .
```

---

## Schritt 4: Environment-Datei auf VPS kopieren

**Von Ihrem lokalen Rechner:**

```bash
cd /root/Projekte/ai-orchestra-gateway
scp .env.production root@217.154.231.194:/opt/kihub/
```

**Oder manuell auf dem VPS erstellen:**

```bash
nano /opt/kihub/.env.production
# Inhalt aus lokaler .env.production einfügen
```

---

## Schritt 5: Services starten

```bash
cd /opt/kihub

# Images pullen und starten
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d

# Logs verfolgen (Ctrl+C zum Beenden)
docker compose -f docker-compose.prod.yml logs -f
```

---

## Schritt 6: Verifizieren

```bash
# Container Status
docker ps

# Health Checks
curl http://localhost:8000/health
curl http://localhost:3000

# SSL prüfen (nach 2-5 Minuten)
curl -I https://kihub.app
curl -I https://api.kihub.app
```

**Erwartete Ausgabe:**
```
HTTP/2 200
strict-transport-security: max-age=31536000; includeSubDomains; preload
```

---

## Schritt 7: GitHub Actions für Auto-Deploy

### 7.1 SSH Key erstellen (falls noch nicht vorhanden)

**Auf Ihrem lokalen Rechner:**

```bash
# Key generieren
ssh-keygen -t ed25519 -C "github-actions@kihub.app" -f ~/.ssh/kihub_deploy

# Public Key anzeigen
cat ~/.ssh/kihub_deploy.pub
```

**Auf dem VPS:**

```bash
# Public Key hinzufügen
echo "INHALT_VON_kihub_deploy.pub" >> ~/.ssh/authorized_keys
```

### 7.2 GitHub Secrets einrichten

Gehen Sie zu: https://github.com/knackw/ai-orchestra-gateway/settings/secrets/actions

Klicken Sie "New repository secret" für jeden Eintrag:

| Secret Name | Wert |
|-------------|------|
| `VPS_HOST` | `217.154.231.194` |
| `VPS_USER` | `root` |
| `VPS_PORT` | `22` |
| `VPS_SSH_KEY` | Inhalt von `~/.ssh/kihub_deploy` (Private Key) |
| `NEXT_PUBLIC_API_URL` | `https://api.kihub.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://mgkuglsdldjaerzbkpsv.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (Ihr Key) |
| `SENTRY_AUTH_TOKEN` | `sntrys_eyJpYXQiOjE3NjUzOTI0ODg...` (Ihr Token) |

### 7.3 Testen

```bash
# Lokale Änderung machen
git add .
git commit -m "Test deployment"
git push origin main
```

→ GitHub Actions startet automatisch
→ Nach ~5 Min ist die neue Version live

---

## Workflow nach Einrichtung

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  git push    │────►│   GitHub     │────►│   IONOS      │
│  to main     │     │   Actions    │     │   VPS        │
└──────────────┘     └──────────────┘     └──────────────┘
                           │
                           ▼
                    1. Tests laufen
                    2. Docker Images bauen
                    3. Push zu GitHub Registry
                    4. SSH Deploy auf VPS
                    5. Health Check
```

---

## Nützliche Befehle

### Logs anzeigen
```bash
# Alle Services
docker compose -f docker-compose.prod.yml logs -f

# Einzelne Services
docker logs -f kihub-backend
docker logs -f kihub-frontend
docker logs -f kihub-traefik
```

### Neustart
```bash
# Einzelner Service
docker restart kihub-backend

# Alle Services
docker compose -f docker-compose.prod.yml restart
```

### Manuelles Update
```bash
cd /opt/kihub
git pull
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
docker image prune -f
```

### Komplett neu starten
```bash
docker compose -f docker-compose.prod.yml down
docker compose -f docker-compose.prod.yml up -d
```

---

## Troubleshooting

### SSL-Zertifikat funktioniert nicht

```bash
# Traefik Logs prüfen
docker logs kihub-traefik | grep -i "acme\|cert\|error"

# DNS prüfen
dig kihub.app +short
dig api.kihub.app +short
# Sollte 217.154.231.194 zurückgeben

# Ports prüfen
curl http://kihub.app  # Sollte zu HTTPS redirecten
```

### Backend nicht erreichbar

```bash
# Container läuft?
docker ps | grep backend

# Health Check
docker exec kihub-backend curl -f http://localhost:8000/health

# Logs prüfen
docker logs kihub-backend --tail 50
```

### Frontend zeigt Fehler

```bash
# Environment prüfen
docker exec kihub-frontend env | grep NEXT

# Logs prüfen
docker logs kihub-frontend --tail 50
```

### Container startet nicht

```bash
# Alle Container anzeigen (auch gestoppte)
docker ps -a

# Logs des gestoppten Containers
docker logs kihub-backend
```

---

## Monitoring

### Sentry Dashboard
https://kihub.sentry.io/

### Container Ressourcen
```bash
docker stats
```

### Disk Usage
```bash
df -h
docker system df
```

---

## Kosten-Übersicht

| Service | Kosten/Monat |
|---------|--------------|
| IONOS VPS | ~8€ |
| kihub.app Domain | ~1€ (12€/Jahr) |
| Supabase (Free Tier) | 0€ |
| Scaleway AI | Pay-per-use |
| Sentry (Free Tier) | 0€ |
| Mailjet (Free Tier) | 0€ |
| Let's Encrypt SSL | 0€ |
| **Gesamt** | **~9€/Monat** |

---

## Warum kein Vercel?

| Aspekt | Vercel | Diese Lösung |
|--------|--------|--------------|
| DSGVO | ⚠️ US-Server | ✅ DE (IONOS) |
| Kosten | ~20€/Mo (Pro) | ~9€/Mo |
| Kontrolle | Limitiert | Voll |
| Backend | Nur Serverless | Docker/FastAPI |
| Vendor Lock-in | Ja | Nein |

**Fazit:** Mit IONOS VPS + Docker haben Sie mehr Kontrolle, sind DSGVO-konform und sparen Geld.

---

## Checkliste

- [ ] Domain DNS konfiguriert (A-Records)
- [ ] VPS Docker installiert
- [ ] Docker Network `web` erstellt
- [ ] Repository geklont
- [ ] `.env.production` auf VPS kopiert
- [ ] Services gestartet
- [ ] SSL-Zertifikate aktiv
- [ ] GitHub Secrets eingerichtet
- [ ] Test-Deployment erfolgreich
