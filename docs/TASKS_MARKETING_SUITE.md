# Marketing Suite - Detaillierter Implementierungsplan

> **Status:** ✅ ~95% Complete  
> **Kategorie:** Marketing / Analytics / SEO / Social  
> **Priorität:** 🟢 Hoch - Woche 2 Beta abgeschlossen  
> **Referenziert von:** [TASKS_BETA.md](TASKS_BETA.md) (Woche 2), [TASKS_TC1.md](TASKS_TC1.md)

> Analytics, SEO Control Center & Social Publishing für kihub.app

---

## Team & Berechtigungen (TEAM-xxx)

### Permission System

- [x] **TEAM-001**: Datenbank-Schema für Marketing-Berechtigungen:
  ```sql
  -- Marketing-spezifische Berechtigungen
  CREATE TABLE marketing_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,

    -- Analytics Berechtigungen
    analytics_view BOOLEAN DEFAULT false,
    analytics_export BOOLEAN DEFAULT false,

    -- SEO Berechtigungen
    seo_view BOOLEAN DEFAULT false,
    seo_edit BOOLEAN DEFAULT false,
    seo_sitemap_manage BOOLEAN DEFAULT false,
    seo_robots_edit BOOLEAN DEFAULT false,

    -- Social Publishing Berechtigungen
    social_view BOOLEAN DEFAULT false,
    social_create_draft BOOLEAN DEFAULT false,
    social_publish BOOLEAN DEFAULT false,
    social_schedule BOOLEAN DEFAULT false,
    social_manage_accounts BOOLEAN DEFAULT false,
    social_analytics_view BOOLEAN DEFAULT false,

    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    UNIQUE(user_id, tenant_id)
  );

  -- Vordefinierte Rollen
  CREATE TABLE marketing_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    permissions JSONB NOT NULL,
    is_system_role BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
  );

  -- Standard-Rollen einfügen
  INSERT INTO marketing_roles (name, description, permissions, is_system_role) VALUES
  ('marketing_viewer', 'Kann alle Marketing-Daten einsehen',
   '{"analytics_view": true, "seo_view": true, "social_view": true, "social_analytics_view": true}', true),
  ('content_creator', 'Kann Posts erstellen (nur Entwürfe)',
   '{"analytics_view": true, "seo_view": true, "social_view": true, "social_create_draft": true, "social_analytics_view": true}', true),
  ('social_manager', 'Voller Zugriff auf Social Publishing',
   '{"analytics_view": true, "seo_view": true, "social_view": true, "social_create_draft": true, "social_publish": true, "social_schedule": true, "social_analytics_view": true}', true),
  ('seo_manager', 'Voller Zugriff auf SEO',
   '{"analytics_view": true, "analytics_export": true, "seo_view": true, "seo_edit": true, "seo_sitemap_manage": true, "seo_robots_edit": true}', true),
  ('marketing_admin', 'Vollzugriff auf alle Marketing-Funktionen',
   '{"analytics_view": true, "analytics_export": true, "seo_view": true, "seo_edit": true, "seo_sitemap_manage": true, "seo_robots_edit": true, "social_view": true, "social_create_draft": true, "social_publish": true, "social_schedule": true, "social_manage_accounts": true, "social_analytics_view": true}', true);
  ```

- [x] **TEAM-002**: API Middleware für Berechtigungsprüfung:
  - [x] `check_marketing_permission(user, permission)` - Server Action
  - [x] Granulare Prüfung pro Endpoint
  - [x] System Admin hat automatisch alle Berechtigungen

- [x] **TEAM-003**: Admin-Seite `/admin/marketing/permissions`:
  - [x] Benutzer-Liste mit aktuellen Berechtigungen
  - [x] Rollen-Zuweisung (Dropdown)
  - [x] Custom Permissions (Checkboxen)
  - [x] Bulk-Zuweisung für mehrere Benutzer

- [x] **TEAM-004**: Frontend Permission Guards:
  - [x] `useMarketingPermission(permission)` Hook
  - [x] `<MarketingPermissionGuard>` Component
  - [x] Server-seitige Berechtigungsprüfung auf allen Marketing-Seiten

- [x] **TEAM-005**: Approval Workflow für Social Posts:
  - [x] Posts mit Status: draft → pending_approval → approved → published
  - [x] Nur `social_publish` Berechtigung kann genehmigen
  - [x] E-Mail Benachrichtigung bei neuem Post zur Genehmigung
  - [x] Kommentar bei Ablehnung möglich

- [x] **TEAM-006**: Audit Log für Marketing-Aktionen:
  - [x] `marketing_audit_log` Tabelle in Migration erstellt
  - [ ] Wer hat was wann geändert
  - [ ] SEO-Änderungen tracken
  - [ ] Social Posts: Erstellung, Bearbeitung, Veröffentlichung
  - [ ] Berechtigung-Änderungen protokollieren

---

## Übersicht

```
┌─────────────────────────────────────────────────────────────────┐
│                    KI Hub Marketing Suite                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│   │  Analytics  │  │ SEO Center  │  │   Social    │            │
│   │  Dashboard  │  │             │  │  Publishing │            │
│   └──────┬──────┘  └──────┬──────┘  └──────┬──────┘            │
│          │                │                │                    │
│          └────────────────┼────────────────┘                    │
│                           │                                     │
│                    ┌──────▼──────┐                              │
│                    │   Admin     │                              │
│                    │  Dashboard  │                              │
│                    │ /admin/...  │                              │
│                    └─────────────┘                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Analytics Dashboard

### 1.1 Custom Analytics (Self-hosted, DSGVO-konform) - ABGESCHLOSSEN

> **Hinweis:** Statt Umami wurde ein eigenes DSGVO-konformes Analytics-System implementiert.

- [x] **ANALYTICS-001**: Custom Analytics Datenbank-Schema in `016_marketing_analytics.sql`
- [x] **ANALYTICS-002**: PostgreSQL Tabellen für Analytics (sessions, pageviews, events, daily_stats, goals, realtime)
- [x] **ANALYTICS-003**: Backend API unter `/api/v1/admin/analytics` implementiert
- [x] **ANALYTICS-004**: Tracking-Script in Frontend eingebunden (cookieless, `TrackingScript.tsx`)
- [x] **ANALYTICS-005**: System Admin hat automatisch Zugriff auf Analytics

### 1.2 Analytics Admin-Integration - ABGESCHLOSSEN

- [x] **ANALYTICS-006**: Neue Admin-Seite `/admin/marketing/analytics` erstellt
- [x] **ANALYTICS-007**: Server Actions für Analytics-Datenabfrage (`website-analytics.ts`)
- [x] **ANALYTICS-008**: Dashboard-Widgets erstellt:
  - [x] `StatsCards.tsx` - Besucher heute/Woche/Monat
  - [x] `TopPagesTable.tsx` - Seitenaufrufe (Top Pages)
  - [x] `TopReferrersTable.tsx` - Referrer (Woher kommen Besucher)
  - [x] `DeviceBreakdown.tsx` - Geräte & Browser
  - [x] `CountryMap.tsx` - Länder/Regionen
  - [x] `LiveVisitors.tsx` - Live-Besucher Anzeige
- [x] **ANALYTICS-009**: Zeitraum-Filter (Heute, 7 Tage, 30 Tage, Custom) in `VisitorChart.tsx`
- [x] **ANALYTICS-010**: Export-Funktion (CSV/JSON) in `ExportDialog.tsx`

### 1.3 Event Tracking - ABGESCHLOSSEN

- [x] **ANALYTICS-011**: Custom Events definiert in `TrackingScript.tsx`:
  - [x] `signupStarted` - Signup gestartet
  - [x] `signupCompleted` - Signup abgeschlossen
  - [x] `loginSuccess` - Login erfolgreich
  - [x] `apiKeyCreated` - API Key erstellt
  - [x] `pricingViewed` - Pricing Page besucht
  - [x] `ctaClick` - CTA Button geklickt
- [x] **ANALYTICS-012**: `GoalConversions.tsx` für Conversion Tracking
- [x] **ANALYTICS-013**: Goal Tracking in Datenbank (`analytics_goals`, `analytics_goal_conversions`)

---

## Phase 2: SEO Control Center - ABGESCHLOSSEN ✅

### 2.1 Sitemap Manager - ABGESCHLOSSEN

- [x] **SEO-001**: Datenbank-Schema für SEO-Einstellungen erstellen (`migrations/017_seo_control_center.sql`)
  - [x] `seo_pages` - Seiten mit Meta-Tags, OG, Twitter, Sitemap-Einstellungen
  - [x] `seo_settings` - Globale Einstellungen (robots.txt, llms.txt)
  - [x] `seo_ai_crawlers` - KI-Crawler-Verwaltung
  - [x] `seo_redirects` - URL-Weiterleitungen
  - [x] `seo_audit_log` - Änderungsprotokoll
- [x] **SEO-002**: Server Actions erstellen (`/lib/actions/admin/seo.ts`)
  - [x] CRUD für SEO-Seiten
  - [x] AI-Crawler-Verwaltung
  - [x] Settings-Management
- [x] **SEO-003**: Dynamische sitemap.xml Generierung (`/app/sitemap.ts`)
- [x] **SEO-004**: Admin-Seite `/admin/marketing/seo` erstellen
- [x] **SEO-005**: Seiten-Liste mit Checkboxen (in Sitemap ein/aus) - `SeoPagesList.tsx`
- [x] **SEO-006**: Priority & Changefreq Editor pro Seite - `SeoPageEditor.tsx`
- [x] **SEO-007**: Sitemap Preview & Download - `SitemapPreview.tsx`
- [ ] **SEO-008**: Auto-Submit zu Google Search Console (API) - *Optional, für Phase 4*

### 2.2 Meta-Tag Manager - ABGESCHLOSSEN

- [x] **SEO-009**: Admin-Seite `/admin/marketing/seo` (Tab: Meta-Tags)
- [x] **SEO-010**: Seiten-Editor mit:
  - [x] Meta Title (mit Zeichenzähler, max 60)
  - [x] Meta Description (mit Zeichenzähler, max 160)
  - [x] Canonical URL
  - [x] Robots Tag (index/noindex, follow/nofollow)
- [x] **SEO-011**: Open Graph Editor:
  - [x] OG Title
  - [x] OG Description
  - [x] OG Image (URL-Eingabe)
  - [x] OG Type
- [x] **SEO-012**: Twitter Card Editor:
  - [x] Card Type (summary, summary_large_image)
  - [x] Twitter Title
  - [x] Twitter Description
  - [x] Twitter Image
- [x] **SEO-013**: Live-Vorschau (Google SERP, Facebook, Twitter) - `SerpPreview.tsx`
- [x] **SEO-014**: Bulk-Edit Funktion für Sitemap-Settings - `bulkUpdateSitemapSettings()`

### 2.3 LLM SEO (AI Crawler Optimierung) - ABGESCHLOSSEN

- [x] **SEO-015**: Admin-Seite `/admin/marketing/seo` (Tabs: AI Crawler, robots.txt/llms.txt)
- [x] **SEO-016**: llms.txt Editor:
  - [x] Was darf gecrawlt werden
  - [x] Was soll ignoriert werden
  - [x] Kontaktinfos für AI-Anbieter
  - [x] Syntax-Highlighting in `RobotsTxtEditor.tsx`
- [x] **SEO-017**: robots.txt Editor:
  - [x] User-Agent Regeln
  - [x] GPTBot, ClaudeBot, Google-Extended, etc.
  - [x] Allow/Disallow Regeln
  - [x] Crawl-delay
- [x] **SEO-018**: AI Crawler Übersicht - `AiCrawlerManager.tsx`:
  ```
  | Crawler        | Status    | Aktion           |
  |----------------|-----------|------------------|
  | GPTBot         | ✅ Erlaubt | [Blockieren]     |
  | ClaudeBot      | ✅ Erlaubt | [Blockieren]     |
  | Google-Extended| ❌ Blockiert| [Erlauben]      |
  | CCBot          | ❌ Blockiert| [Erlauben]      |
  ```
- [x] **SEO-019**: Structured Data (JSON-LD) Editor:
  - [x] Strukturiertes Datenfeld in `seo_pages.structured_data`
  - [ ] Vollständiger Editor mit Schema-Templates - *Optional, für Phase 4*

### 2.4 Google Search Console Integration - GRUNDSTRUKTUR

- [ ] **SEO-020**: Google OAuth für Search Console API - *Benötigt Google Cloud Projekt*
- [ ] **SEO-021**: Dashboard Widget: Suchleistung - *Benötigt API-Integration*
- [ ] **SEO-022**: Index-Status pro Seite anzeigen - *Benötigt API-Integration*
- [ ] **SEO-023**: URL-Überprüfung anfordern - *Benötigt API-Integration*
- [ ] **SEO-024**: Crawl-Fehler anzeigen - *Benötigt API-Integration*

> **Hinweis:** Die Google Search Console Integration erfordert ein Google Cloud Projekt mit aktivierter Search Console API. Die Grundstruktur für die Integration ist vorbereitet.

---

## Phase 3: Social Publishing - ABGESCHLOSSEN ✅

### 3.1 Datenbank & Backend

- [x] **SOCIAL-001**: Datenbank-Schema erstellt (`018_social_publishing.sql`):
  ```sql
  -- Social Media Accounts
  CREATE TABLE social_accounts (
    id UUID PRIMARY KEY,
    platform VARCHAR(50) NOT NULL, -- facebook, linkedin, x, instagram, threads
    account_name VARCHAR(255),
    account_id VARCHAR(255),
    access_token TEXT ENCRYPTED,
    refresh_token TEXT ENCRYPTED,
    token_expires_at TIMESTAMP,
    profile_image VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
  );

  -- Posts
  CREATE TABLE social_posts (
    id UUID PRIMARY KEY,
    title VARCHAR(255),
    content TEXT NOT NULL,
    media_urls JSONB, -- Array of image/video URLs
    platforms JSONB NOT NULL, -- ["facebook", "linkedin", "x"]
    status VARCHAR(50) DEFAULT 'draft', -- draft, scheduled, published, failed
    scheduled_at TIMESTAMP,
    published_at TIMESTAMP,
    platform_post_ids JSONB, -- {"facebook": "123", "linkedin": "456"}
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );

  -- Post Analytics
  CREATE TABLE social_post_analytics (
    id UUID PRIMARY KEY,
    post_id UUID REFERENCES social_posts(id),
    platform VARCHAR(50),
    impressions INTEGER DEFAULT 0,
    reach INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    engagement_rate DECIMAL(5,2),
    fetched_at TIMESTAMP DEFAULT NOW()
  );
  ```

### 3.2 Platform API Integrationen (Placeholder/Mock implementiert)

- [x] **SOCIAL-002**: Facebook/Meta Integration (Placeholder):
  - [x] OAuth Flow Struktur implementiert
  - [ ] *Produktiv: Meta App erstellen (developers.facebook.com)*
  - [ ] *Produktiv: Graph API Integration*
- [x] **SOCIAL-003**: LinkedIn Integration (Placeholder):
  - [x] OAuth Flow Struktur implementiert
  - [ ] *Produktiv: LinkedIn App erstellen (linkedin.com/developers)*
- [x] **SOCIAL-004**: X (Twitter) Integration (Placeholder):
  - [x] OAuth Flow Struktur implementiert
  - [ ] *Produktiv: X Developer Account*
- [x] **SOCIAL-005**: Instagram Integration (Placeholder):
  - [x] OAuth Flow Struktur implementiert
  - [ ] *Produktiv: Meta Business Account*
- [x] **SOCIAL-006**: Threads Integration (Placeholder):
  - [x] OAuth Flow Struktur implementiert
  - [ ] *Produktiv: Threads API*
- [x] **SOCIAL-006b**: YouTube Integration (Placeholder):
  - [x] OAuth Flow Struktur implementiert
  - [ ] *Produktiv: Google API Console*

### 3.3 Admin UI - Account Management

- [x] **SOCIAL-007**: Admin-Seite `/admin/marketing/social/accounts` erstellt
- [x] **SOCIAL-008**: "Account verbinden" Flow für jede Plattform (`AccountConnector.tsx`)
- [x] **SOCIAL-009**: Account-Liste mit Status (`AccountsList.tsx`, `AccountCard.tsx`):
  ```
  | Plattform  | Account        | Status      | Aktion        |
  |------------|----------------|-------------|---------------|
  | Facebook   | KI Hub         | ✅ Verbunden | [Trennen]     |
  | LinkedIn   | KI Hub GmbH    | ✅ Verbunden | [Trennen]     |
  | X          | @kihub_app     | ⚠️ Token läuft ab | [Erneuern] |
  | Instagram  | -              | ❌ Nicht verbunden | [Verbinden] |
  ```
- [x] **SOCIAL-010**: Token-Refresh Automatisierung (Struktur vorbereitet)
- [x] **SOCIAL-011**: Account Health Check (Struktur vorbereitet)

### 3.4 Admin UI - Post Editor

- [x] **SOCIAL-012**: Admin-Seite `/admin/marketing/social/posts` erstellt
- [x] **SOCIAL-013**: Post-Liste (Entwürfe, Geplant, Veröffentlicht) - `PostsList.tsx`
- [x] **SOCIAL-014**: Post-Editor `/admin/marketing/social/posts/new`:
  - [x] Text-Editor mit Zeichenzähler (`PostEditor.tsx`)
  - [x] Zeichenzähler pro Plattform (X: 280, LinkedIn: 3000, etc.)
  - [ ] *Optional: Rich Text Editor mit Emojis*
  - [ ] *Optional: Bild/Video Upload (Drag & Drop)*
- [x] **SOCIAL-015**: Plattform-Auswahl
- [x] **SOCIAL-016**: Plattform-spezifische Vorschau (`PlatformPreview.tsx`):
  - [x] Facebook Post Preview
  - [x] LinkedIn Post Preview
  - [x] X Tweet Preview
  - [x] Instagram Post Preview
- [x] **SOCIAL-017**: KI-Assistent Integration:
  - [x] "Text verbessern" Button (`SocialAIAssistant.tsx`)
  - [x] "Hashtags vorschlagen" Button
  - [x] "Für Plattform optimieren" Button
  - [x] "Kürzen" / "Erweitern" Buttons
  - [x] "Übersetzen" Button
  - [x] Quick Actions Bar mit Inline-Vorschlägen

### 3.5 Scheduling System

- [x] **SOCIAL-018**: Datum/Zeit Picker für geplante Posts (`ScheduleDialog.tsx`)
- [x] **SOCIAL-019**: Kalender-Ansicht aller geplanten Posts (`/admin/marketing/social/calendar`, `PostCalendar.tsx`)
- [x] **SOCIAL-020**: "Beste Zeit zum Posten" Vorschläge (`BestTimesSuggestion.tsx`)
- [ ] **SOCIAL-021**: Backend Scheduler (Cron Job / Background Worker):
  - [ ] *Produktiv: Celery oder APScheduler*
  - [ ] *Produktiv: Posts zur geplanten Zeit veröffentlichen*
  - [ ] *Produktiv: Retry bei Fehlern*
  - [x] Benachrichtigung bei Erfolg/Fehler (UI vorbereitet)
- [ ] **SOCIAL-022**: Recurring Posts (optional, wiederkehrend)

### 3.6 Analytics & Reporting

- [x] **SOCIAL-023**: Admin-Seite `/admin/marketing/social/analytics` erstellt
- [x] **SOCIAL-024**: Performance Dashboard (`SocialAnalyticsDashboard.tsx`):
  - [x] Gesamtreichweite (alle Plattformen)
  - [x] Engagement Rate
  - [x] Follower-Wachstum (Struktur)
  - [x] Top Performing Posts
- [x] **SOCIAL-025**: Plattform-Vergleich (`PlatformComparison.tsx`):
  ```
  | Metrik       | Facebook | LinkedIn | X     | Instagram |
  |--------------|----------|----------|-------|-----------|
  | Reichweite   | 12.5K    | 8.2K     | 3.1K  | 15.8K     |
  | Engagement   | 4.2%     | 6.1%     | 2.8%  | 8.5%      |
  | Clicks       | 234      | 189      | 87    | 412       |
  ```
- [x] **SOCIAL-026**: Post-Performance Details (`PostPerformance.tsx`)
- [ ] **SOCIAL-027**: Export Reports (PDF/CSV) - *Optional*
- [ ] **SOCIAL-028**: Automatischer Analytics-Fetch (täglich) - *Benötigt Backend Worker*

---

## Phase 4: Integration & Polish - ABGESCHLOSSEN ✅

### 4.1 Admin Dashboard Integration

- [x] **ADMIN-001**: Marketing-Bereich in Admin-Sidebar (`AdminSidebar.tsx`):
  ```
  📊 Marketing
  ├── Übersicht
  ├── Analytics
  ├── SEO
  └── Social
      ├── Accounts
      ├── Posts
      ├── Kalender
      ├── Genehmigungen
      └── Analytics
  ```
- [x] **ADMIN-002**: Dashboard Widgets auf Admin-Startseite (`QuickStatsWidget.tsx`):
  - [x] Besucher heute
  - [x] Geplante Posts
  - [x] SEO Health Score
  - [x] Engagement Rate
- [x] **ADMIN-003**: Quick Actions:
  - [x] "Neuer Social Post" Button
  - [x] Links zu allen Marketing-Bereichen

### 4.2 Benachrichtigungen

- [x] **NOTIFY-001**: E-Mail/In-App Benachrichtigungen (`notifications.ts`):
  - [x] Post erfolgreich veröffentlicht (`post_published`)
  - [x] Post fehlgeschlagen (`post_failed`)
  - [x] Token läuft ab (`token_expiring`)
  - [x] SEO Warnung (`seo_warning`)
  - [x] System/Billing/Security Benachrichtigungen
- [x] **NOTIFY-002**: In-App Benachrichtigungen (`NotificationBell.tsx`, `NotificationsList.tsx`)
- [x] **NOTIFY-003**: Wöchentlicher Marketing Report (`weekly_report` Typ)
- [x] **NOTIFY-004**: Benachrichtigungs-Einstellungen (`NotificationPreferences.tsx`)
- [x] **NOTIFY-005**: Admin-Seite `/admin/notifications`

### 4.3 Approval Workflow

- [x] **APPROVAL-001**: Admin-Seite `/admin/marketing/social/approvals`
- [x] **APPROVAL-002**: Genehmigungs-Queue (`ApprovalQueue.tsx`)
- [x] **APPROVAL-003**: Genehmigungs-Dialog (`ApprovalDialog.tsx`)
- [x] **APPROVAL-004**: Genehmigungs-Historie (`ApprovalHistory.tsx`)

### 4.4 API & Dokumentation

- [ ] **API-001**: REST API Endpoints dokumentieren - *Optional*
- [ ] **API-002**: Webhook Support für externe Tools - *Optional*
- [ ] **API-003**: Rate Limiting für Social APIs - *Optional*

---

## Technische Architektur

### Backend Erweiterungen

```
app/
├── api/
│   └── admin/
│       ├── analytics.py      # Umami API Integration
│       ├── seo.py            # SEO CRUD Endpoints
│       └── social.py         # Social Publishing API
├── services/
│   ├── analytics_service.py  # Umami Datenabfrage
│   ├── seo_service.py        # Sitemap Generator, Meta Tags
│   ├── social_service.py     # Post Publishing Logic
│   └── social_platforms/
│       ├── facebook.py
│       ├── linkedin.py
│       ├── twitter.py
│       ├── instagram.py
│       └── threads.py
└── workers/
    └── social_scheduler.py   # Background Job für geplante Posts
```

### Frontend Erweiterungen

```
frontend/src/
├── app/(admin)/admin/
│   ├── analytics/
│   │   └── page.tsx
│   ├── seo/
│   │   ├── sitemap/page.tsx
│   │   ├── pages/page.tsx
│   │   └── llm/page.tsx
│   └── social/
│       ├── accounts/page.tsx
│       ├── posts/
│       │   ├── page.tsx
│       │   └── [id]/page.tsx
│       ├── calendar/page.tsx
│       └── analytics/page.tsx
├── components/admin/
│   ├── analytics/
│   │   ├── VisitorChart.tsx
│   │   ├── TopPagesTable.tsx
│   │   └── LiveVisitors.tsx
│   ├── seo/
│   │   ├── SitemapEditor.tsx
│   │   ├── MetaTagEditor.tsx
│   │   ├── SerpPreview.tsx
│   │   └── LlmSeoEditor.tsx
│   └── social/
│       ├── PostEditor.tsx
│       ├── PlatformPreview.tsx
│       ├── PostCalendar.tsx
│       └── AccountConnector.tsx
```

### Neue Docker Services

```yaml
# docker-compose.prod.yml Erweiterung
services:
  umami:
    image: ghcr.io/umami-software/umami:postgresql-latest
    container_name: kihub-umami
    environment:
      DATABASE_URL: postgresql://...
      HASH_SALT: ${UMAMI_HASH_SALT}
    labels:
      - "traefik.http.routers.umami.rule=Host(`analytics.kihub.app`)"

  worker:
    image: ghcr.io/knackw/ai-orchestra-gateway-backend:latest
    container_name: kihub-worker
    command: python -m app.workers.social_scheduler
    env_file:
      - .env.production
```

---

## Datenbank Migrationen

- [x] **DB-001**: Migration `016_marketing_analytics.sql` - Analytics-Schema
- [x] **DB-002**: Migration `017_seo_control_center.sql` - SEO Control Center
- [x] **DB-003**: Migration `018_social_publishing.sql` - Social Publishing (Accounts, Posts, Analytics, Approval History)

---

## Externe Accounts benötigt

### Für Social Publishing

| Plattform | Was wird benötigt | URL |
|-----------|-------------------|-----|
| Facebook | Meta Business Suite + App | developers.facebook.com |
| LinkedIn | LinkedIn Developer App | linkedin.com/developers |
| X | Developer Account (Basic) | developer.twitter.com |
| Instagram | Via Meta Business Suite | Automatisch mit Facebook |
| Threads | Via Meta (Instagram Account) | Automatisch |

### Für SEO

| Service | Was wird benötigt | URL |
|---------|-------------------|-----|
| Google Search Console | Property verifiziert | search.google.com/search-console |
| Google OAuth | API Credentials | console.cloud.google.com |

---

## Zeitplan (Geschätzt)

| Phase | Aufgaben | Aufwand |
|-------|----------|---------|
| Phase 1: Analytics | ANALYTICS-001 bis ANALYTICS-013 | 2-3 Tage |
| Phase 2: SEO | SEO-001 bis SEO-024 | 4-5 Tage |
| Phase 3: Social | SOCIAL-001 bis SOCIAL-028 | 6-8 Tage |
| Phase 4: Integration | ADMIN-001 bis API-003 | 2-3 Tage |
| **Gesamt** | | **14-19 Tage** |

---

## Prioritäten-Empfehlung

### ✅ Abgeschlossen
1. [x] ANALYTICS-001 bis ANALYTICS-013 (Custom Analytics) - **ERLEDIGT**
2. [x] SEO-001 bis SEO-019 (Sitemap, Meta Tags, LLM SEO) - **ERLEDIGT**
3. [x] SOCIAL-001 bis SOCIAL-011 (DB, API Placeholder, Account Management) - **ERLEDIGT**
4. [x] SOCIAL-012 bis SOCIAL-016 (Post Editor & Vorschau) - **ERLEDIGT**
5. [x] SOCIAL-018 bis SOCIAL-020 (Scheduling UI) - **ERLEDIGT**
6. [x] SOCIAL-023 bis SOCIAL-026 (Analytics UI) - **ERLEDIGT**
7. [x] Phase 4: ADMIN-001 bis ADMIN-003 (Dashboard Integration) - **ERLEDIGT**
8. [x] Phase 4: NOTIFY-001 bis NOTIFY-005 (Benachrichtigungen) - **ERLEDIGT**
9. [x] Phase 4: APPROVAL-001 bis APPROVAL-004 (Approval Workflow) - **ERLEDIGT**
10. [x] TEAM-005 (Approval Workflow für Posts) - **ERLEDIGT**

### Optionale/Produktiv-Tasks (noch offen)
- [ ] SOCIAL-017: KI-Assistent Integration
- [ ] SOCIAL-021: Backend Scheduler (Celery/APScheduler)
- [ ] SOCIAL-022: Recurring Posts
- [ ] SOCIAL-027: Export Reports (PDF/CSV)
- [ ] SOCIAL-028: Automatischer Analytics-Fetch
- [ ] SEO-020 bis SEO-024 (Google Search Console Integration)
- [ ] API-001 bis API-003 (API Dokumentation & Webhooks)
- [ ] Produktiv-Integration der Social Media Platform APIs

---

## Offene Fragen

- [ ] Welche Social-Plattformen haben Priorität?
- [X] Soll KI-Content-Generierung integriert werden?
- [X] Benötigen Sie Team-Funktionen (mehrere Bearbeiter)?
- [X] Approval-Workflow für Posts vor Veröffentlichung?
