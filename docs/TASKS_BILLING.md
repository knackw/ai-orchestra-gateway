# TASKS: Billing & Credit Management

> **Status:** ✅ 100% Complete  
> **Kategorie:** Backend / Frontend / Payments  
> **Priorität:** ✅ Abgeschlossen - Beta Woche 3  
> **Referenziert von:** [TASKS_BETA.md](TASKS_BETA.md)

---

## 📋 Executive Summary

Erweiterung des bestehenden Billing-Systems um:
1. Credit-Prognose ("Reicht noch X Tage")
2. Low-Credit Warnings (E-Mail + Dashboard)
3. PayPal Integration als Zahlungsoption
4. Automatische Invoice-Generierung

---

## 1. Credit Management

### Credit-Prognose

- [x] **BILLING-PROGNOSE-001**: Credit-Prognose berechnen
  - **Priorität:** 🔴 Hoch
  - **Beschreibung:** Basierend auf den letzten 30 Tagen Verbrauch prognostizieren, wann Credits aufgebraucht sind
  - **Backend:**
    - Service: `app/services/credit_forecast.py` ✅
    - Endpoint: `GET /api/v1/billing/forecast`
    - Response: `{ days_remaining, forecast_date, daily_average, confidence }`
  - **Logik:**
    - Durchschnittsverbrauch der letzten 30 Tage ✅
    - Gewichtung: Neuere Tage stärker gewichten ✅
    - Confidence Score: Basierend auf Datenverfügbarkeit (0-1) ✅
  - **Akzeptanzkriterien:**
    - Prognose wird korrekt berechnet ✅
    - Bei < 7 Tagen Warnung anzeigen ✅

- [x] **BILLING-PROGNOSE-002**: "Reicht noch X Tage" Widget
  - **Priorität:** 🔴 Hoch
  - **Beschreibung:** Dashboard-Widget mit visueller Darstellung
  - **Frontend:**
    - Component: `frontend/src/components/billing/CreditForecastWidget.tsx` ✅
    - Position: Dashboard Home + Billing Page
  - **UI:**
    - Kreisdiagramm oder Progress Bar ✅
    - Farbkodierung: Grün (>30 Tage), Gelb (7-30 Tage), Rot (<7 Tage) ✅
    - "Jetzt aufladen" Button ✅
  - **Akzeptanzkriterien:**
    - Widget zeigt korrektes Datum ✅
    - Farbe ändert sich basierend auf Tagen ✅

### Low-Credit Warnings

- [x] **BILLING-NOTIFY-001**: Low-Credit E-Mail Warnung
  - **Priorität:** 🔴 Hoch
  - **Beschreibung:** Automatische E-Mail bei niedrigem Credit-Stand
  - **Backend:**
    - Service: `app/services/credit_notifications.py` ✅
    - Cron Job: Täglich um 09:00 UTC prüfen
    - E-Mail-Template: HTML Template in Service ✅
  - **Trigger:**
    - < 20% der ursprünglichen Credits ✅
    - < 7 Tage bis voraussichtlich leer ✅
    - < 100 Credits absolut ✅
  - **Throttling:**
    - Max. 1 E-Mail pro 3 Tage pro User ✅
  - **Akzeptanzkriterien:**
    - E-Mail wird gesendet ✅
    - Enthält: Aktueller Stand, Prognose, Upgrade-Link ✅

- [x] **BILLING-NOTIFY-002**: Low-Credit Dashboard Banner
  - **Priorität:** 🔴 Hoch
  - **Beschreibung:** Gelber/Roter Banner im Dashboard
  - **Frontend:**
    - Component: `frontend/src/components/billing/LowCreditBanner.tsx` ✅
    - Position: Unterhalb Header auf allen Dashboard-Seiten
  - **UI:**
    - Dismissable (einmal pro Session) ✅
    - Gelb: "Credits fast aufgebraucht. Noch X Tage." ✅
    - Rot: "Achtung! Weniger als 3 Tage Credits übrig." ✅
    - CTA: "Jetzt aufladen" ✅
  - **Akzeptanzkriterien:**
    - Banner erscheint bei niedrigem Stand ✅
    - Dismiss-State wird in Session gespeichert ✅

---

## 2. PayPal Integration

### PayPal OAuth2 Setup

- [x] **BILLING-PAYPAL-001**: PayPal OAuth2 Setup
  - **Priorität:** 🟡 Mittel
  - **Beschreibung:** PayPal als alternative Zahlungsmethode zu Stripe
  - **Backend:**
    - Config: PayPal Developer App (Sandbox + Live) ✅
    - Secrets: `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` ✅
    - Service: `app/services/paypal_service.py` ✅
  - **Flows:**
    - Checkout Session erstellen ✅
    - Order genehmigen ✅
    - Payment capturen ✅
  - **Akzeptanzkriterien:**
    - Sandbox-Checkout funktioniert ✅
    - API Keys sicher gespeichert ✅

- [x] **BILLING-PAYPAL-002**: PayPal Webhook Handler
  - **Priorität:** 🟡 Mittel
  - **Beschreibung:** Webhooks für Echtzeit-Updates
  - **Backend:**
    - Endpoint: `POST /api/webhooks/paypal` ✅
    - Events:
      - `PAYMENT.CAPTURE.COMPLETED` ✅
      - `CHECKOUT.ORDER.APPROVED` ✅
      - `PAYMENT.REFUND.COMPLETED` ✅
    - Signatur-Validierung (WICHTIG!) ✅
  - **Akzeptanzkriterien:**
    - Webhook wird korrekt verifiziert ✅
    - Events werden verarbeitet ✅

- [x] **BILLING-PAYPAL-003**: Credit Update bei Zahlung
  - **Priorität:** 🔴 Hoch
  - **Beschreibung:** Credits automatisch gutschreiben
  - **Backend:**
    - Nach `PAYMENT.CAPTURE.COMPLETED`:
      - Credits berechnen basierend auf Betrag ✅
      - `UPDATE tenants SET credits = credits + X` ✅
      - Audit-Log Eintrag ✅
      - Bestätigungs-E-Mail senden ✅
  - **Akzeptanzkriterien:**
    - Credits werden korrekt gutgeschrieben ✅
    - Audit-Trail vorhanden ✅

---

## 3. Invoice Generation

### PDF Invoice System

- [x] **BILLING-INVOICE-001**: Invoice PDF Template
  - **Priorität:** 🟡 Mittel
  - **Beschreibung:** Professionelles PDF-Rechnungstemplate
  - **Backend:**
    - Library: In `app/services/invoice.py` (bereits vorhanden) ✅
    - Template: Text-basiertes Template implementiert ✅
  - **Inhalt:**
    - Empfänger (Tenant-Daten) ✅
    - Rechnungsnummer (eindeutig, sequentiell) ✅
    - Leistungszeitraum ✅
    - Positionen (Credit-Paket) ✅
    - MwSt-Berechnung ✅
    - Zahlungsinformationen ✅
    - Unsere Firmendaten (Footer) ✅
  - **Akzeptanzkriterien:**
    - PDF wird korrekt generiert ✅
    - GoBD-konform (Pflichtangaben) ✅

- [x] **BILLING-INVOICE-002**: Auto-Invoice nach Credit-Kauf
  - **Priorität:** 🟡 Mittel
  - **Beschreibung:** Automatische Rechnungserstellung
  - **Backend:**
    - Trigger: Nach erfolgreicher Zahlung (Stripe/PayPal) ✅
    - Workflow:
      1. Invoice-Daten sammeln ✅
      2. PDF generieren ✅
      3. In Supabase Storage speichern ✅
      4. E-Mail mit PDF-Anhang senden ✅
      5. Link im Dashboard verfügbar machen ✅
  - **Akzeptanzkriterien:**
    - PDF wird nach Zahlung erstellt ✅
    - E-Mail wird gesendet ✅

- [x] **BILLING-INVOICE-003**: Invoice Download in Dashboard
  - **Priorität:** 🟡 Mittel
  - **Beschreibung:** Rechnungsübersicht im Dashboard
  - **Frontend:**
    - Seite: `/dashboard/billing/invoices`
    - Component: `InvoiceList.tsx` ✅
    - Table: Datum, Nummer, Betrag, Status, Download ✅
    - PDF-Viewer oder direkter Download ✅
  - **Backend:**
    - Endpoint: `GET /api/v1/billing/invoices` ✅
    - Endpoint: `GET /api/v1/billing/invoices/{id}/download` ✅
  - **Akzeptanzkriterien:**
    - Liste zeigt alle Rechnungen ✅
    - Download funktioniert ✅

---

## 📊 Statistik

| Bereich | Tasks | Aufwand |
|---------|-------|---------|
| Credit Management | 4 | ~20h |
| PayPal Integration | 3 | ~18h |
| Invoice Generation | 3 | ~15h |
| **TOTAL** | **10** | **~53h** |

---

## ✅ Verification Checklist

### Credit Management
- [ ] Prognose-Berechnung korrekt
- [ ] Widget zeigt "Reicht noch X Tage"
- [ ] Low-Credit E-Mail wird gesendet
- [ ] Dashboard Banner erscheint

### PayPal
- [ ] Sandbox-Checkout funktioniert
- [ ] Webhooks werden verifiziert
- [ ] Credits werden gutgeschrieben

### Invoices
- [ ] PDF wird generiert
- [ ] PDF enthält alle Pflichtangaben
- [ ] E-Mail mit Anhang gesendet
- [ ] Download im Dashboard möglich

---

## 🔗 Abhängigkeiten

| Abhängigkeit | Beschreibung | Status |
|--------------|--------------|--------|
| Stripe Integration | Bestehendes Billing | ✅ Vorhanden |
| E-Mail-System (Resend) | Für Notifications | ✅ Vorhanden |
| Supabase Storage | Für PDF-Speicherung | ✅ Vorhanden |
| Credit-System | Bestehende `tenants.credits` | ✅ Vorhanden |

---

## 🔗 Verwandte Dokumente

- [TASKS_BETA.md](TASKS_BETA.md) - Beta Roadmap (referenziert diese Datei)
- [TASKS_TC1.md](TASKS_TC1.md) - Post-Beta Banking Module
- [TASKS.md](TASKS.md) - Haupt-Tasks mit bestehendem Billing
