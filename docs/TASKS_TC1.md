# TASKS: Technical Candidate 1 (TC1) - Post-Beta Roadmap

> **Ziel:** Feature-Erweiterung nach erfolgreichem Beta Launch
> **Timeline:** 8-12 Wochen nach Beta
> **Priorität:** 🟡 Wertsteigernde Features für zahlende Kunden
> **Pre-Requisite:** TASKS_BETA.md muss 100% abgeschlossen sein

---

## ⚠️ Wichtiger Hinweis

> [!IMPORTANT]
> **Single Source of Truth:** Diese Datei ist eine ROADMAP mit Verweisen.
> Die tatsächlichen Tasks befinden sich in den jeweiligen `TASKS_*.md` Dateien.
> 
> **TC1 startet ERST nach Beta Launch!**
> Priorisierung basiert auf Customer Feedback während der Beta-Phase.

---

## Übersicht

```
TC1-Phase 1 │ AI Content Features    → TASKS_AI.md (NEU)
TC1-Phase 2 │ Banking Module         → TASKS_BANKING.md (NEU)
TC1-Phase 3 │ Enterprise Features    → TASKS_ENTERPRISE.md (NEU)
TC1-Phase 4 │ SEO & Analytics        → TASKS_MARKETING_SUITE.md
TC1-Phase 5 │ Advanced Testing       → TASKS_TESTING.md
```

---

## TC1-Phase 1: AI Content Features 🤖

**Neue Datei:** [TASKS_AI.md](TASKS_AI.md) (zu erstellen)

> [!TIP]
> Nutze die eigene AI Gateway API für Content-Generierung!
> "Dogfooding" der eigenen Plattform.

### KI-Assistent für Social Publishing

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| AI-SOCIAL-001 | "Text verbessern" Button | 🔴 Hoch | 4h |
| AI-SOCIAL-002 | "Hashtags vorschlagen" Feature | 🔴 Hoch | 3h |
| AI-SOCIAL-003 | "Für Plattform optimieren" (LinkedIn vs. Twitter) | 🟡 Mittel | 5h |
| AI-SOCIAL-004 | Ton-Anpassung (Formal/Casual/Professionell) | 🟡 Mittel | 4h |
| AI-SOCIAL-005 | Multi-Sprachen-Support (DE→EN Translation) | 🟢 Nice | 3h |

### KI-Vorschläge im Dashboard

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| AI-DASH-001 | Usage-Analyse: "Ihr Nutzungsmuster" | 🟡 Mittel | 6h |
| AI-DASH-002 | Credit-Optimierung: "So sparen Sie Credits" | 🟡 Mittel | 4h |
| AI-DASH-003 | Provider-Empfehlung basierend auf Nutzung | 🟢 Nice | 5h |

### Prompt Library

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| AI-PROMPT-001 | Prompt Template System | 🔴 Hoch | 8h |
| AI-PROMPT-002 | Öffentliche Prompt Library | 🟡 Mittel | 6h |
| AI-PROMPT-003 | Private Prompt-Sammlung pro Tenant | 🟡 Mittel | 5h |
| AI-PROMPT-004 | Prompt-Sharing (Team-Feature) | 🟢 Nice | 4h |

**Geschätzter Aufwand Phase 1:** ~57h (~2 Wochen)

---

## TC1-Phase 2: Banking Module 💰

**Neue Datei:** [TASKS_BANKING.md](TASKS_BANKING.md) (zu erstellen)

> [!IMPORTANT]
> Feature von E-Rechnung Hub übernehmen!
> Ermöglicht professionelles Credit-Management für Enterprise-Kunden.

### Multi-Payment-Management

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| BANK-001 | `payment_accounts` Table (Stripe, PayPal, SEPA) | 🔴 Hoch | 3h |
| BANK-002 | Account-Übersichtsseite | 🔴 Hoch | 5h |
| BANK-003 | PayPal Webhook Integration | 🔴 Hoch | 6h |
| BANK-004 | SEPA Direct Debit (Enterprise) | 🟡 Mittel | 8h |

### Credit-Prognose (Erweitert)

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| BANK-PROG-001 | 30-Tage Prognose-Chart | 🔴 Hoch | 6h |
| BANK-PROG-002 | "Credits reichen bis" Datum | 🔴 Hoch | 3h |
| BANK-PROG-003 | Auto-Recharge Setting | 🟡 Mittel | 5h |
| BANK-PROG-004 | Budget-Limits pro API Key | 🟡 Mittel | 4h |

### Automatischer Abgleich

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| BANK-REC-001 | Zahlung ↔ Credit-Kauf Matching | 🟡 Mittel | 5h |
| BANK-REC-002 | Invoice ↔ Zahlung Matching | 🟡 Mittel | 4h |
| BANK-REC-003 | Reconciliation Report | 🟢 Nice | 6h |

### Cashflow-Reports

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| BANK-REP-001 | Einnahmen vs. Kosten (EK vs. VK) | 🔴 Hoch | 5h |
| BANK-REP-002 | Provider-Kostenaufschlüsselung | 🟡 Mittel | 4h |
| BANK-REP-003 | Monatlicher Report PDF | 🟢 Nice | 6h |

**Geschätzter Aufwand Phase 2:** ~70h (~2.5 Wochen)

---

## TC1-Phase 3: Enterprise Features 🏢

**Neue Datei:** [TASKS_ENTERPRISE.md](TASKS_ENTERPRISE.md) (zu erstellen)

### Team & Collaboration

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| ENT-TEAM-001 | Team Invite Flow | 🔴 Hoch | 6h |
| ENT-TEAM-002 | Role-Based Access Control (Admin/Member/Viewer) | 🔴 Hoch | 8h |
| ENT-TEAM-003 | Team API Key Sharing | 🟡 Mittel | 5h |
| ENT-TEAM-004 | Activity Feed pro Team | 🟡 Mittel | 4h |

### SSO & Security

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| ENT-SEC-001 | SAML SSO Integration | 🟡 Mittel | 12h |
| ENT-SEC-002 | OIDC SSO (Azure AD, Okta) | 🟡 Mittel | 10h |
| ENT-SEC-003 | IP Whitelist pro Tenant | 🔴 Hoch | 4h |
| ENT-SEC-004 | Audit Log Export (CSV/JSON) | 🟡 Mittel | 3h |

### Custom Branding

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| ENT-BRAND-001 | Custom Logo Upload | 🟡 Mittel | 4h |
| ENT-BRAND-002 | Custom Primary Color | 🟡 Mittel | 3h |
| ENT-BRAND-003 | White-Label Option | 🟢 Nice | 8h |

### SLA & Support

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| ENT-SLA-001 | Priority Queue für Enterprise | 🔴 Hoch | 5h |
| ENT-SLA-002 | Dedicated Support Channel | 🟡 Mittel | 4h |
| ENT-SLA-003 | Uptime SLA Dashboard | 🟢 Nice | 6h |

**Geschätzter Aufwand Phase 3:** ~82h (~3 Wochen)

---

## TC1-Phase 4: SEO & Analytics 📊

**Quelle:** [TASKS_MARKETING_SUITE.md](TASKS_MARKETING_SUITE.md)

### Google Search Console Integration

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| SEO-020 | Google OAuth für Search Console API | 🟡 Mittel | 6h |
| SEO-021 | Dashboard Widget: Suchleistung | 🟡 Mittel | 5h |
| SEO-022 | Index-Status pro Seite | 🟢 Nice | 4h |
| SEO-023 | URL-Überprüfung anfordern | 🟢 Nice | 3h |
| SEO-024 | Crawl-Fehler anzeigen | 🟢 Nice | 4h |

### Advanced Analytics

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| ANALYTICS-ADV-001 | Funnel Analysis (Signup→First API→Paid) | 🔴 Hoch | 8h |
| ANALYTICS-ADV-002 | Cohort Analysis | 🟡 Mittel | 6h |
| ANALYTICS-ADV-003 | Revenue Attribution | 🟡 Mittel | 5h |
| ANALYTICS-ADV-004 | Custom Event Tracking | 🟢 Nice | 4h |

### Export & Reporting

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| SOCIAL-027 | Export Reports (PDF/CSV) | 🟡 Mittel | 6h |
| SEO-008 | Auto-Submit zu Google Search Console | 🟢 Nice | 4h |
| API-001 | REST API Endpoints dokumentieren | 🟡 Mittel | 8h |
| API-002 | Webhook Support für externe Tools | 🟢 Nice | 6h |

**Geschätzter Aufwand Phase 4:** ~69h (~2.5 Wochen)

---

## TC1-Phase 5: Advanced Testing 🧪

**Quelle:** [TASKS_TESTING.md](TASKS_TESTING.md)

> [!TIP]
> Inspiriert vom E-Rechnung Hub mit 89 Playwright Tasks!

### Playwright Test Suite Expansion

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| TEST-PW-001 | Authentication Flow Tests (16+) | 🔴 Hoch | 8h |
| TEST-PW-002 | Dashboard Widget Tests | 🔴 Hoch | 6h |
| TEST-PW-003 | API Key CRUD Tests | 🔴 Hoch | 5h |
| TEST-PW-004 | Billing/Subscription Tests | 🟡 Mittel | 5h |
| TEST-PW-005 | Admin Panel Tests | 🟡 Mittel | 6h |
| TEST-PW-006 | Social Publishing Tests | 🟡 Mittel | 5h |

### Visual Regression Testing

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| TEST-VIS-001 | Percy/Chromatic Setup | 🟡 Mittel | 4h |
| TEST-VIS-002 | Critical Path Screenshots | 🟡 Mittel | 3h |
| TEST-VIS-003 | Dark Mode Comparison | 🟢 Nice | 2h |

### Load Testing

| Task-ID | Beschreibung | Priorität | Aufwand |
|---------|--------------|-----------|---------|
| TEST-LOAD-001 | k6/Locust Setup | 🟡 Mittel | 4h |
| TEST-LOAD-002 | API Endpoint Load Tests | 🟡 Mittel | 6h |
| TEST-LOAD-003 | Concurrent User Simulation | 🟢 Nice | 5h |

**Geschätzter Aufwand Phase 5:** ~59h (~2 Wochen)

---

## Statistik

| Phase | Tasks | Aufwand | Wochen |
|-------|-------|---------|--------|
| Phase 1: AI Content | 13 | ~57h | 2 |
| Phase 2: Banking | 14 | ~70h | 2.5 |
| Phase 3: Enterprise | 14 | ~82h | 3 |
| Phase 4: SEO/Analytics | 13 | ~69h | 2.5 |
| Phase 5: Testing | 11 | ~59h | 2 |
| **TOTAL** | **65** | **~337h** | **~12 Wochen** |

---

## Priorisierung nach Customer Feedback

> [!NOTE]
> Die tatsächliche Reihenfolge der TC1-Phasen wird basierend auf:
> - Beta-User Feedback
> - Support-Ticket-Analyse
> - Feature-Request-Voting
> - Revenue-Impact-Analyse
> 
> nach der Beta-Phase angepasst.

### Quick Wins (Sofort nach Beta)
1. AI-SOCIAL-001: "Text verbessern" Button
2. BANK-PROG-002: "Credits reichen bis" Widget
3. ENT-SEC-003: IP Whitelist

### High Value (Enterprise-Readiness)
1. ENT-TEAM-001/002: Team & RBAC
2. ENT-SEC-001/002: SSO
3. BANK-004: SEPA Direct Debit

### Nice-to-Have (Nach Stabilisierung)
1. AI-PROMPT Library
2. Visual Regression Testing
3. White-Label Option

---

## Verwandte Dateien (zu erstellen)

| Datei | Beschreibung | Erstellen |
|-------|--------------|-----------|
| [TASKS_AI.md](TASKS_AI.md) | AI Content Features | Bei TC1-Start |
| [TASKS_BANKING.md](TASKS_BANKING.md) | Banking/Credit Module | Bei TC1-Start |
| [TASKS_ENTERPRISE.md](TASKS_ENTERPRISE.md) | Enterprise Features | Bei TC1-Start |
| [TASKS_TESTING.md](TASKS_TESTING.md) | Testing Suite | Bei Beta (Woche 4) |
| [TASKS_BILLING.md](TASKS_BILLING.md) | Billing Features | Bei Beta (Woche 3) |

---

## Abhängigkeiten

```
TASKS_BETA.md (100% ✅)
       │
       ▼
TASKS_TC1.md ────┬──► TASKS_AI.md
                 │
                 ├──► TASKS_BANKING.md
                 │
                 ├──► TASKS_ENTERPRISE.md
                 │
                 └──► TASKS_MARKETING_SUITE.md (erweitert)
```

---

> [!IMPORTANT]
> **TC1 ist kein Sprint, sondern ein Marathon.**
> Features werden basierend auf Kundenfeedback priorisiert und iterativ released.
> Ziel: Monatliche Feature-Releases nach Beta.
