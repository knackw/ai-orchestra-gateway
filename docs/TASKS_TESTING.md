# TASKS: Testing & Quality Assurance

> **Status:** ✅ 100% Complete  
> **Kategorie:** E2E Testing / Accessibility / Performance  
> **Priorität:** ✅ Abgeschlossen - Beta Woche 4  
> **Referenziert von:** [TASKS_BETA.md](TASKS_BETA.md), [TASKS_TC1.md](TASKS_TC1.md)

---

## 📋 Executive Summary

Erweiterung der bestehenden Playwright-Tests um:
1. E2E Tests für neue Beta-Features (Onboarding, Billing)
2. Accessibility Audit (Lighthouse > 90, Axe-Core)
3. Performance Audit (Core Web Vitals)
4. Launch-Readiness Checks

---

## 1. E2E Testing Extension

### Onboarding Flow Tests

- [x] **TEST-E2E-001**: Onboarding Flow Tests ✅
  - **Priorität:** 🔴 Hoch
  - **Datei:** `frontend/e2e/onboarding.spec.ts`
  - **Tests:**
    1. Welcome Modal erscheint bei erstem Login
    2. Carousel-Navigation funktioniert
    3. "Überspringen" speichert State
    4. Empty States erscheinen bei leeren Listen
    5. Progress Tracker zeigt korrekten Fortschritt
    6. API Key Wizard Durchlauf
    7. Playground Quickstart Banner
  - **Akzeptanzkriterien:**
    - Alle Tests grün
    - State wird korrekt in Supabase gespeichert

### API Key Management Tests

- [x] **TEST-E2E-002**: API Key Management Tests ✅
  - **Priorität:** 🔴 Hoch
  - **Datei:** `frontend/e2e/api-keys.spec.ts`
  - **Tests:**
    1. API Key erstellen
    2. Key wird einmalig angezeigt
    3. Copy-Button funktioniert
    4. Key-Liste lädt korrekt
    5. Key löschen mit Bestätigung
    6. Key deaktivieren/aktivieren
    7. Provider-Filter funktioniert
  - **Akzeptanzkriterien:**
    - CRUD vollständig getestet
    - Edge Cases abgedeckt

### Playground Tests

- [x] **TEST-E2E-003**: Playground Tests ✅
  - **Priorität:** 🔴 Hoch
  - **Datei:** `frontend/e2e/playground.spec.ts`
  - **Tests:**
    1. Playground lädt ohne Fehler
    2. Model-Dropdown zeigt alle Models
    3. Prompt eingeben und senden
    4. Streaming Response wird angezeigt
    5. Parameter-Panel funktioniert
    6. View Code Button zeigt Code
    7. Copy as cURL funktioniert
  - **Akzeptanzkriterien:**
    - Chat-Flow funktioniert
    - Parameter werden angewendet

### Billing Flow Tests

- [x] **TEST-E2E-004**: Billing Flow Tests ✅
  - **Priorität:** 🟡 Mittel
  - **Datei:** `frontend/e2e/billing.spec.ts`
  - **Tests:**
    1. Billing Page lädt
    2. Credit-Balance angezeigt
    3. Credit-Prognose Widget funktioniert
    4. Upgrade-Button führt zu Checkout
    5. Invoice-Liste lädt
    6. PDF-Download funktioniert
    7. Low-Credit Banner erscheint (Mock niedriger Stand)
  - **Akzeptanzkriterien:**
    - Stripe Checkout wird erreicht (nicht abgeschlossen)
    - Mock-Mode für Tests

### Social Publishing Tests

- [x] **TEST-E2E-005**: Social Publishing Tests ✅
  - **Priorität:** 🟡 Mittel
  - **Datei:** `frontend/e2e/social-publishing.spec.ts`
  - **Tests:**
    1. Social Dashboard lädt
    2. Neuer Post erstellen
    3. Plattform-Auswahl funktioniert
    4. Post-Preview aktualisiert sich
    5. Scheduling-Dialog öffnet
    6. Kalender-Ansicht lädt
    7. Approval-Workflow (Entwurf → Genehmigt)
  - **Akzeptanzkriterien:**
    - Post-Erstellung funktioniert
    - Scheduling UI funktioniert

---

## 2. Accessibility Audit

### Lighthouse Accessibility

- [ ] **TEST-A11Y-001**: Lighthouse Audit (Score > 90)
  - **Priorität:** 🔴 Hoch
  - **Tool:** `@lhci/cli`
  - **Seiten zu testen:**
    - Landing Page
    - Login / Signup
    - Dashboard Home
    - API Keys
    - Playground
    - Billing
    - Settings
  - **Akzeptanzkriterien:**
    - Accessibility Score > 90 auf allen Seiten
    - Keine Critical Errors

### Axe-Core Integration

- [ ] **TEST-A11Y-002**: Axe-Core Integration
  - **Priorität:** 🔴 Hoch
  - **Library:** `@axe-core/playwright`
  - **Datei:** `frontend/e2e/accessibility.spec.ts`
  - **Tests:**
    - Automatische Axe-Checks auf allen Seiten
    - WCAG 2.1 AA Regeln
    - Best Practices
  - **Akzeptanzkriterien:**
    - Keine Violations mit Severity "critical" oder "serious"
    - Minor issues dokumentiert

### Keyboard Navigation

- [ ] **TEST-A11Y-003**: Keyboard Navigation Tests
  - **Priorität:** 🟡 Mittel
  - **Datei:** `frontend/e2e/keyboard-navigation.spec.ts`
  - **Tests:**
    1. Tab-Reihenfolge korrekt
    2. Focus-Indikatoren sichtbar
    3. Skip Links funktionieren
    4. Modals: Focus Trap
    5. Dropdown-Menüs: Arrow Keys
    6. ESC schließt Modals
  - **Akzeptanzkriterien:**
    - Alle interaktiven Elemente per Tastatur erreichbar
    - Focus-Stil erkennbar

### Screen Reader Tests

- [ ] **TEST-A11Y-004**: Screen Reader Tests
  - **Priorität:** 🟢 Nice-to-have
  - **Manuell oder mit Voiceover/NVDA**
  - **Checks:**
    - ARIA Labels vorhanden
    - Live Regions (Toasts, Alerts)
    - Formulare: Labels verknüpft
    - Bilder: Alt-Texte
    - Tabellen: Header-Assoziationen
  - **Akzeptanzkriterien:**
    - Keine kritischen Screen Reader Probleme

---

## 3. Performance Audit

### Lighthouse Performance

- [ ] **TEST-PERF-001**: Lighthouse Performance (Score > 80)
  - **Priorität:** 🟡 Mittel
  - **Tool:** `@lhci/cli`
  - **Seiten:**
    - Landing Page (wichtigste!)
    - Dashboard Home
    - Playground
  - **Metriken:**
    - FCP (First Contentful Paint) < 1.8s
    - LCP (Largest Contentful Paint) < 2.5s
    - CLS (Cumulative Layout Shift) < 0.1
    - TBT (Total Blocking Time) < 200ms
  - **Akzeptanzkriterien:**
    - Performance Score > 80
    - Core Web Vitals alle grün

### Core Web Vitals

- [ ] **TEST-PERF-002**: Core Web Vitals Check
  - **Priorität:** 🟡 Mittel
  - **Tool:** `web-vitals` NPM Package
  - **Datei:** `frontend/src/lib/web-vitals.ts`
  - **Metriken tracken:**
    - LCP
    - FID/INP
    - CLS
  - **Reporting:**
    - In Analytics Dashboard (optional)
    - Console Logs in Development
  - **Akzeptanzkriterien:**
    - Alle Vitals im "Good" Bereich

### Bundle Size Optimization

- [ ] **TEST-PERF-003**: Bundle Size Optimization
  - **Priorität:** 🟢 Nice-to-have
  - **Tool:** `@next/bundle-analyzer`
  - **Checks:**
    - Keine ungenutzten Dependencies
    - Tree Shaking funktioniert
    - Lazy Loading für schwere Components
  - **Target:**
    - Initial Bundle < 150KB gzipped
    - Largest Chunk < 100KB
  - **Akzeptanzkriterien:**
    - Bundle Report analysiert
    - Größte Chunks identifiziert

---

## 4. Beta Launch Checks

### Environment & Config

- [x] **LAUNCH-001**: BETA_MODE Environment Variable ✅
  - **Priorität:** 🔴 Hoch
  - **Backend:** `BETA_MODE=true` aktiviert Beta-Features
  - **Frontend:** Liest aus `NEXT_PUBLIC_BETA_MODE`
  - **Effekte:**
    - Beta Badge in Header
    - Feedback Widget aktiviert
    - Analytics Events getaggt mit "beta"

- [x] **LAUNCH-002**: Beta Badge in UI ✅
  - **Priorität:** 🔴 Hoch
  - **Component:** `frontend/src/components/shared/BetaBadge.tsx`
  - **Position:** Header (rechts neben Logo)
  - **Styling:** Orange Badge "BETA"
  - **Tooltip:** "Diese App befindet sich in der Beta-Phase"

### Feedback System

- [x] **LAUNCH-003**: Feedback Widget aktivieren ✅
  - **Priorität:** 🔴 Hoch
  - **Quelle:** Bereits in TASKS.md als UI-003 implementiert
  - **Checks:**
    - Floating Button sichtbar (nur wenn eingeloggt)
    - Modal öffnet korrekt
    - Feedback wird in DB gespeichert
    - Optional: E-Mail-Benachrichtigung

### Deployment

- [ ] **LAUNCH-004**: Production Deploy Script
  - **Priorität:** 🔴 Hoch
  - **Datei:** `scripts/deploy-production.sh`
  - **Steps:**
    1. Tests ausführen
    2. Build erstellen
    3. Docker Images bauen
    4. Push zu Registry
    5. Rolling Update auf VPS
    6. Health Check
  - **Akzeptanzkriterien:**
    - Zero-Downtime Deployment
    - Rollback möglich

- [ ] **LAUNCH-005**: DNS/SSL Verification
  - **Priorität:** 🔴 Hoch
  - **Checks:**
    - Domain zeigt auf VPS
    - SSL-Zertifikat gültig
    - HTTPS Redirect funktioniert
    - HSTS Header gesetzt
  - **Akzeptanzkriterien:**
    - SSL Labs Score A oder A+

---

## 📊 Statistik

| Bereich | Tasks | Aufwand |
|---------|-------|---------|
| E2E Testing | 5 | ~30h |
| Accessibility | 4 | ~15h |
| Performance | 3 | ~10h |
| Launch Checks | 5 | ~12h |
| **TOTAL** | **17** | **~67h** |

---

## ✅ Final Launch Checklist

### E2E Tests
- [ ] Onboarding Flow grün
- [ ] API Key Management grün
- [ ] Playground grün
- [ ] Billing Flow grün
- [ ] Social Publishing grün

### Accessibility
- [ ] Lighthouse A11y Score > 90
- [ ] Axe-Core: Keine critical/serious Violations
- [ ] Keyboard Navigation funktioniert
- [ ] Screen Reader: Keine kritischen Issues

### Performance
- [ ] Lighthouse Perf Score > 80
- [ ] Core Web Vitals: Alle grün
- [ ] Bundle Size analysiert

### Launch
- [ ] BETA_MODE aktiviert
- [ ] Beta Badge sichtbar
- [ ] Feedback Widget aktiv
- [ ] Deploy Script getestet
- [ ] SSL/DNS verifiziert

---

## 🔗 TC1 Testing (Post-Beta)

Für erweiterte Tests nach Beta siehe [TASKS_TC1.md](TASKS_TC1.md):
- TEST-PW-001 bis TEST-PW-006: Playwright Suite Expansion
- TEST-VIS-001 bis TEST-VIS-003: Visual Regression Testing
- TEST-LOAD-001 bis TEST-LOAD-003: Load Testing

---

## 🔗 Verwandte Dokumente

- [TASKS_BETA.md](TASKS_BETA.md) - Beta Roadmap (referenziert diese Datei)
- [TASKS_TC1.md](TASKS_TC1.md) - Post-Beta Advanced Testing
- [TASKS.md](TASKS.md) - Haupt-Tasks mit bestehenden Tests (TEST-004, TEST-005)
