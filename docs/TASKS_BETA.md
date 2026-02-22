# TASKS: Beta Launch Roadmap (4 Wochen)

> **Ziel:** Beta-Ready MVP für AI Orchestra Gateway (KI Hub)
> **Timeline:** 4 Wochen
> **Priorität:** 🔴 Kritische Features für öffentlichen Beta Launch
> **Start:** 2026-01-10

---

## ⚠️ Wichtiger Hinweis

> [!IMPORTANT]
> **Single Source of Truth:** Diese Datei ist eine ROADMAP mit Verweisen.
> Die tatsächlichen Tasks befinden sich in den jeweiligen `TASKS_*.md` Dateien.
> 
> **Nach Implementation:** Markiere Tasks als `[x]` in der **Quell-Datei**, nicht hier!
> 
> **Beispiel:**
> - Implementiere `ONBOARD-INF-001`
> - Öffne `TASKS_ONBOARDING.md`
> - Ändere `[ ] ONBOARD-INF-001` zu `[x] ONBOARD-INF-001`

---

## Übersicht

```
Phase 1-8 ✅ │ Core Complete         → TASKS.md (100% erledigt)
Marketing ✅ │ ~90% Complete        → TASKS_MARKETING_SUITE.md
─────────────────────────────────────────────────────────
Woche 1      │ Onboarding MVP        → TASKS_ONBOARDING.md
Woche 2      │ Social Publishing     → TASKS_MARKETING_SUITE.md
Woche 3      │ Billing Enhancement   → TASKS_BILLING.md (NEU)
Woche 4      │ Testing & Launch      → TASKS_TESTING.md (NEU)
```

---

## Aktueller Status (vor Beta)

| Bereich | Status | Quelle |
|---------|--------|--------|
| **Core Infrastructure (Phase 1-6)** | ✅ 100% | TASKS.md |
| **Frontend (Phase 6-7)** | ✅ 100% | TASKS.md |
| **Scaleway Integration (Phase 8)** | ✅ 100% | TASKS.md |
| **Vertex AI Integration (Phase 9)** | ✅ 100% | TASKS.md |
| **Marketing Suite** | 🟡 ~90% | TASKS_MARKETING_SUITE.md |
| **Onboarding** | 🔴 0% | TASKS_ONBOARDING.md |

---

## Woche 1: Onboarding MVP 🚀

> [!IMPORTANT]
> **Kritischster Gap!** Ohne Onboarding sinkt die Aktivierungsrate auf ~40%.
> Mit Onboarding: ~70% Aktivierung, 3x Trial-to-Paid Conversion.

**Quelle:** [TASKS_ONBOARDING.md](TASKS_ONBOARDING.md)

### Onboarding Infrastruktur

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| ONBOARD-INF-001 | `onboarding_state` Table (Supabase) | ⬜ |
| ONBOARD-INF-002 | `useOnboarding` Hook | ⬜ |
| ONBOARD-INF-003 | OnboardingProvider Context | ⬜ |
| ONBOARD-INF-004 | Onboarding Progress API | ⬜ |
| ONBOARD-INF-005 | "Überspringen" Logik | ⬜ |

### Welcome Modal

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| ONBOARD-WELCOME-001 | Welcome Modal Component | ⬜ |
| ONBOARD-WELCOME-002 | Multi-Step Carousel | ⬜ |
| ONBOARD-WELCOME-003 | Value Proposition Slides | ⬜ |
| ONBOARD-WELCOME-004 | i18n (DE/EN) | ⬜ |
| ONBOARD-WELCOME-005 | Accessibility (Focus, ESC) | ⬜ |

### Empty States

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| ONBOARD-EMPTY-001 | EmptyState Component (reusable) | ⬜ |
| ONBOARD-EMPTY-002 | Dashboard Empty State | ⬜ |
| ONBOARD-EMPTY-003 | API Keys Empty State | ⬜ |
| ONBOARD-EMPTY-004 | Usage Empty State | ⬜ |
| ONBOARD-EMPTY-005 | Billing Empty State | ⬜ |

### API Key Setup Guide

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| ONBOARD-APIKEY-001 | API Key Wizard Modal | ⬜ |
| ONBOARD-APIKEY-002 | Key Copy mit Feedback | ⬜ |
| ONBOARD-APIKEY-003 | Provider Selection UI | ⬜ |
| ONBOARD-APIKEY-004 | "Key erstellt" Success State | ⬜ |
| ONBOARD-APIKEY-005 | Redirect zu Playground | ⬜ |

### Playground Quickstart

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| ONBOARD-PLAY-001 | Quickstart Banner im Playground | ⬜ |
| ONBOARD-PLAY-002 | Beispiel-Prompt vorausfüllen | ⬜ |
| ONBOARD-PLAY-003 | "Erste Anfrage" Celebration | ⬜ |
| ONBOARD-PLAY-004 | Provider Explainer Tooltips | ⬜ |

### Progress Tracker

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| ONBOARD-PROGRESS-001 | Progress Tracker Component | ⬜ |
| ONBOARD-PROGRESS-002 | Dashboard Widget Card | ⬜ |
| ONBOARD-PROGRESS-003 | Checklist Items Logik | ⬜ |
| ONBOARD-PROGRESS-004 | "Onboarding fertig" Button | ⬜ |

**Verification Checklist (Woche 1):**
- [ ] Welcome Modal erscheint beim ersten Login
- [ ] "Überspringen" speichert in Supabase
- [ ] Empty States zeigen bei leeren Listen
- [ ] API Key Wizard führt durch Erstellung
- [ ] Playground zeigt Quickstart-Hinweise
- [ ] Progress Tracker zeigt korrekten Fortschritt
- [ ] i18n: DE + EN Texte vorhanden
- [ ] WCAG 2.1 AA: Focus Management, Keyboard
- [ ] Mobile: Responsive Modals

---

## Woche 2: Social Publishing Live 📱

**Quelle:** [TASKS_MARKETING_SUITE.md](TASKS_MARKETING_SUITE.md)

### Backend Scheduler (KRITISCH)

> [!WARNING]
> Ohne Backend Scheduler werden geplante Posts NICHT ausgeführt!

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| SOCIAL-021 | Backend Scheduler (Celery oder APScheduler) | ⬜ |
| SOCIAL-022 | Recurring Posts (Optional) | ⬜ |
| SOCIAL-028 | Automatischer Analytics-Fetch | ⬜ |

### LinkedIn Live-Integration (B2B Priorität)

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| SOCIAL-003-LIVE | LinkedIn OAuth App erstellen | ⬜ |
| SOCIAL-003-API | LinkedIn API Integration | ⬜ |
| SOCIAL-003-POST | LinkedIn Post Publishing | ⬜ |
| SOCIAL-003-TEST | LinkedIn Integration Tests | ⬜ |

### Audit Log Completion

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| TEAM-006a | SEO-Änderungen tracken | ⬜ |
| TEAM-006b | Social Posts Audit | ⬜ |
| TEAM-006c | Berechtigung-Änderungen protokollieren | ⬜ |

**Verification Checklist (Woche 2):**
- [ ] Geplante Posts werden automatisch veröffentlicht
- [ ] LinkedIn OAuth Flow funktioniert
- [ ] Post erscheint auf LinkedIn
- [ ] Audit Log zeigt alle Marketing-Aktionen

---

## Woche 3: Billing Enhancement 💳

**Quelle:** [TASKS_BILLING.md](TASKS_BILLING.md) (NEU zu erstellen)

### Credit Management

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| BILLING-PROGNOSE-001 | Credit-Prognose berechnen | ⬜ |
| BILLING-PROGNOSE-002 | "Reicht noch X Tage" Widget | ⬜ |
| BILLING-NOTIFY-001 | Low-Credit E-Mail Warnung | ⬜ |
| BILLING-NOTIFY-002 | Low-Credit Dashboard Banner | ⬜ |

### PayPal Integration

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| BILLING-PAYPAL-001 | PayPal OAuth2 Setup | ⬜ |
| BILLING-PAYPAL-002 | PayPal Webhook Handler | ⬜ |
| BILLING-PAYPAL-003 | Credit Update bei Zahlung | ⬜ |

### Invoice Generation

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| BILLING-INVOICE-001 | Invoice PDF Template | ⬜ |
| BILLING-INVOICE-002 | Auto-Invoice nach Credit-Kauf | ⬜ |
| BILLING-INVOICE-003 | Invoice Download in Dashboard | ⬜ |

**Verification Checklist (Woche 3):**
- [ ] Credit-Prognose Widget zeigt Tage bis leer
- [ ] Low-Credit Warnung bei < 20% Credits
- [ ] PayPal Checkout funktioniert
- [ ] Credits werden nach Zahlung gutgeschrieben
- [ ] PDF-Invoice wird generiert und downloadbar

---

## Woche 4: Testing & Launch 🧪

**Quelle:** [TASKS_TESTING.md](TASKS_TESTING.md) (NEU zu erstellen)

### E2E Testing Extension

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| TEST-E2E-001 | Onboarding Flow Tests | ⬜ |
| TEST-E2E-002 | API Key Management Tests | ⬜ |
| TEST-E2E-003 | Playground Tests | ⬜ |
| TEST-E2E-004 | Billing Flow Tests | ⬜ |
| TEST-E2E-005 | Social Publishing Tests | ⬜ |

### Accessibility Audit

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| TEST-A11Y-001 | Lighthouse Audit (Score > 90) | ⬜ |
| TEST-A11Y-002 | Axe-Core Integration | ⬜ |
| TEST-A11Y-003 | Keyboard Navigation Tests | ⬜ |
| TEST-A11Y-004 | Screen Reader Tests | ⬜ |

### Performance Audit

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| TEST-PERF-001 | Lighthouse Performance (Score > 80) | ⬜ |
| TEST-PERF-002 | Core Web Vitals Check | ⬜ |
| TEST-PERF-003 | Bundle Size Optimization | ⬜ |

### Beta Launch

| Task-ID | Beschreibung | Status |
|---------|--------------|--------|
| LAUNCH-001 | BETA_MODE Environment Variable | ⬜ |
| LAUNCH-002 | Beta Badge in UI | ⬜ |
| LAUNCH-003 | Feedback Widget aktivieren | ⬜ |
| LAUNCH-004 | Production Deploy Script | ⬜ |
| LAUNCH-005 | DNS/SSL Verification | ⬜ |

**Final Launch Checklist:**
- [ ] Alle Onboarding Features funktionieren
- [ ] Social Scheduler läuft
- [ ] LinkedIn Integration live
- [ ] Credit-Prognose aktiv
- [ ] PayPal Checkout funktioniert
- [ ] E2E Tests grün (>80% Coverage)
- [ ] Lighthouse Accessibility > 90
- [ ] Lighthouse Performance > 80
- [ ] Feedback Widget sichtbar
- [ ] Beta Badge angezeigt
- [ ] HTTPS aktiv (SSL)
- [ ] Backup eingerichtet

---

## Statistik

| Woche | Tasks | Hauptquelle |
|-------|-------|-------------|
| 1 | 28 | TASKS_ONBOARDING.md |
| 2 | 10 | TASKS_MARKETING_SUITE.md |
| 3 | 10 | TASKS_BILLING.md |
| 4 | 17 | TASKS_TESTING.md |
| **TOTAL** | **65** | |

**Geschätzter Aufwand:** ~100-120h (~4 Wochen bei 30h/Woche)

---

## Workflow

```
1. Wähle Task aus dieser Roadmap
2. Öffne die Quell-Datei (z.B. TASKS_ONBOARDING.md)
3. Implementiere den Task
4. Markiere in Quell-Datei: [ ] → [x]
5. Update VERSION, CHANGELOG.md
6. Commit mit Task-ID: "feat(onboarding): ONBOARD-INF-001 create onboarding_state table"
```

---

## Nach Beta Launch:

Siehe [TASKS_TC1.md](TASKS_TC1.md) für Post-Beta Features:
- AI Features → KI-Content-Generierung für Social Posts
- Banking Module → Credit Management mit Bankabgleich
- Premium Features → Enterprise Tier Features
- Google Search Console → SEO-020 bis SEO-024

---

> [!IMPORTANT]
> **Fokus auf MVP!** Alles was nicht in dieser Roadmap ist, kommt in TASKS_TC1.md.
> "Done is better than perfect."
