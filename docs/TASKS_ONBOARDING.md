# TASKS: User Onboarding System

> **Status:** 🔴 Kritisch für Beta Launch  
> **Kategorie:** Frontend / UX  
> **Priorität:** 🔴 Höchste Priorität für Benutzeraktivierung und Retention  
> **Zielgruppe:** Neue Benutzer des AI Orchestra Gateway Dashboards  
> **Referenziert von:** [TASKS_BETA.md](TASKS_BETA.md) (Woche 1)

---

## 📋 Executive Summary

### Warum Onboarding für AI Orchestra Gateway?

> [!IMPORTANT]
> **Begründung:** AI Orchestra Gateway ist ein API-First SaaS-Produkt mit mehreren Komponenten:
> - **API Keys** für Authentifizierung
> - **Playground** zum Testen von AI-Anfragen
> - **Dashboard** für Monitoring und Usage
> - **Multi-Provider** für Anthropic/Scaleway/Vertex AI
>
> Ohne gezieltes Onboarding besteht die Gefahr, dass Nutzer:
> 1. Den Wert des Multi-Provider-Gateways nicht verstehen
> 2. Keine API Keys erstellen
> 3. Die Playground-Funktionen nicht entdecken
> 4. Frühzeitig abspringen (hohe Churn-Rate)

### Business Case

| Metrik | Ohne Onboarding | Mit Onboarding |
|--------|-----------------|----------------|
| **Aktivierungsrate** | ~40% | ~70% |
| **Time-to-First-API** | ~10 Minuten | ~2 Minuten |
| **7-Day Retention** | ~25% | ~50% |
| **Trial-to-Paid Conversion** | ~5% | ~15% |

---

## 🎯 Onboarding-Strategie

### User Journey Map

```
1. Signup              → Welcome Modal mit Value Proposition
2. Dashboard (leer)    → API Key erstellen (CTA)
3. API Key erstellt    → Playground testen (Tutorial)
4. Erste Anfrage       → Usage Dashboard erkunden
5. Onboarding fertig   → Tarif wählen / Upgrade
```

### Onboarding-Phasen

| Phase | Trigger | Aktion | Ziel |
|-------|---------|--------|------|
| **Phase 1** | Erstes Login | Welcome Modal | Value Proposition verstehen |
| **Phase 2** | Dashboard leer | Setup Wizard | Ersten API Key erstellen |
| **Phase 3** | Key erstellt | Playground Guide | Erste API-Anfrage senden |
| **Phase 4** | Erste Anfrage | Usage Tour | Dashboard verstehen |
| **Phase 5** | Onboarding done | Upgrade CTA | Tarif wählen |

---

## 📦 Feature-Komponenten

### 1. Welcome Modal System

**Beschreibung:** Mehrstufiger Welcome-Dialog beim ersten Login

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  🚀 Willkommen bei AI Orchestra Gateway!               │
│                                                         │
│  In nur 3 Schritten zur ersten AI-Anfrage:             │
│                                                         │
│  ○ API Key erstellen                                   │
│  ○ Playground testen                                   │
│  ○ Erste Anfrage senden                                │
│                                                         │
│  [Los geht's →]           [Überspringen]               │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 2. Empty State CTAs

**Beschreibung:** Kontextbezogene Handlungsaufforderungen bei leeren Bereichen

- **Dashboard:** "Noch keine Aktivität. Erstellen Sie Ihren ersten API Key."
- **API Keys:** "Keine API Keys vorhanden. Jetzt Key erstellen."
- **Usage:** "Noch keine API-Anfragen. Testen Sie den Playground."
- **Billing:** "Kein Tarif aktiv. Tarife vergleichen."

### 3. API Key Setup Guide

**Beschreibung:** Step-by-Step Tutorial für API Key Erstellung

```
Schritt 1: API Key erstellen
┌─────────────────────────────────────────────────────────┐
│ Name: [Mein erster Key_________________]               │
│                                                         │
│ [✓] Anthropic    [✓] Scaleway    [ ] Vertex AI         │
│                                                         │
│                                    [Key erstellen →]    │
└─────────────────────────────────────────────────────────┘

Schritt 2: Key kopieren
┌─────────────────────────────────────────────────────────┐
│ sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxx                         │
│                                           [📋 Kopieren] │
└─────────────────────────────────────────────────────────┘

Schritt 3: Erste Anfrage [Playground öffnen →]
```

### 4. Playground Quickstart

**Beschreibung:** Geführte erste API-Anfrage im Playground

1. Provider auswählen → Dropdown
2. Prompt eingeben → Beispiel-Prompt vorausfüllen
3. Senden → Echtzeit-Response
4. Erfolg → "🎉 Ihre erste AI-Anfrage war erfolgreich!"

### 5. Progress Tracker

**Beschreibung:** Visueller Fortschrittsbalken im Dashboard

```
Onboarding: 60% abgeschlossen
████████░░░░░░░░ 3/5 Schritte

✓ Konto erstellt
✓ API Key generiert
✓ Playground getestet
○ Dashboard erkundet
○ Tarif gewählt

[Onboarding fortsetzen →]
```

---

## 📋 Task-Liste

### 1. Onboarding Basis-Infrastruktur (ONBOARD-INF)

| Task-ID | Beschreibung | Priorität | Status |
|---------|--------------|-----------|---------|
| ONBOARD-INF-001 | `onboarding_state` Table (Supabase) | 🔴 Hoch | ✅ Done |
| ONBOARD-INF-002 | `useOnboarding` Hook | 🔴 Hoch | ✅ Done |
| ONBOARD-INF-003 | OnboardingProvider Context | 🔴 Hoch | ✅ Done |
| ONBOARD-INF-004 | Onboarding Progress API | 🔴 Hoch | ✅ Done |
| ONBOARD-INF-005 | "Überspringen" Logik | 🟡 Mittel | ✅ Done |

### 2. Welcome Modal (ONBOARD-WELCOME)

| Task-ID | Beschreibung | Priorität | Status |
|---------|--------------|-----------|---------|
| ONBOARD-WELCOME-001 | Welcome Modal Component | 🔴 Hoch | ✅ Done |
| ONBOARD-WELCOME-002 | Multi-Step Carousel | 🟡 Mittel | ✅ Done |
| ONBOARD-WELCOME-003 | Value Proposition Slides | 🟡 Mittel | ✅ Done |
| ONBOARD-WELCOME-004 | i18n (DE/EN) | 🔴 Hoch | ✅ Done |
| ONBOARD-WELCOME-005 | Accessibility (Focus, ESC) | 🔴 Hoch | ✅ Done |

### 3. Empty States (ONBOARD-EMPTY)

| Task-ID | Beschreibung | Priorität | Status |
|---------|--------------|-----------|---------|
| ONBOARD-EMPTY-001 | EmptyState Component (reusable) | 🔴 Hoch | ✅ Done |
| ONBOARD-EMPTY-002 | Dashboard Empty State | 🔴 Hoch | ✅ Done |
| ONBOARD-EMPTY-003 | API Keys Empty State | 🔴 Hoch | ✅ Done |
| ONBOARD-EMPTY-004 | Usage Empty State | 🟡 Mittel | ✅ Done |
| ONBOARD-EMPTY-005 | Billing Empty State | 🟡 Mittel | ✅ Done |

### 4. API Key Setup Guide (ONBOARD-APIKEY)

| Task-ID | Beschreibung | Priorität | Status |
|---------|--------------|-----------|---------|
| ONBOARD-APIKEY-001 | API Key Wizard Modal | 🔴 Hoch | ✅ Done |
| ONBOARD-APIKEY-002 | Key Copy mit Feedback | 🔴 Hoch | ✅ Done |
| ONBOARD-APIKEY-003 | Provider Selection UI | 🟡 Mittel | ✅ Done |
| ONBOARD-APIKEY-004 | "Key erstellt" Success State | 🟡 Mittel | ✅ Done |
| ONBOARD-APIKEY-005 | Redirect zu Playground | 🟡 Mittel | ✅ Done |

### 5. Playground Quickstart (ONBOARD-PLAY)

| Task-ID | Beschreibung | Priorität | Status |
|---------|--------------|-----------|---------|
| ONBOARD-PLAY-001 | Quickstart Banner im Playground | 🟡 Mittel | ✅ Done |
| ONBOARD-PLAY-002 | Beispiel-Prompt vorausfüllen | 🟡 Mittel | ✅ Done |
| ONBOARD-PLAY-003 | "Erste Anfrage" Celebration | 🟢 Nice-to-have | ✅ Done |
| ONBOARD-PLAY-004 | Provider Explainer Tooltips | 🟡 Mittel | ✅ Done |

### 6. Progress Tracker (ONBOARD-PROGRESS)

| Task-ID | Beschreibung | Priorität | Status |
|---------|--------------|-----------|---------|
| ONBOARD-PROGRESS-001 | Progress Tracker Component | 🟡 Mittel | ✅ Done |
| ONBOARD-PROGRESS-002 | Dashboard Widget Card | 🟡 Mittel | ✅ Done |
| ONBOARD-PROGRESS-003 | Checklist Items Logik | 🟡 Mittel | ✅ Done |
| ONBOARD-PROGRESS-004 | "Onboarding fertig" Button | 🟡 Mittel | ✅ Done |

---

## 🗄️ Datenbankschema

### onboarding_state Table

```sql
-- Supabase Migration: 2026XXXX_create_onboarding_state.sql

CREATE TABLE onboarding_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  
  -- Onboarding Progress
  is_complete BOOLEAN DEFAULT FALSE,
  skipped_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  -- Step Completion
  step_welcome_seen BOOLEAN DEFAULT FALSE,
  step_apikey_created BOOLEAN DEFAULT FALSE,
  step_playground_used BOOLEAN DEFAULT FALSE,
  step_dashboard_explored BOOLEAN DEFAULT FALSE,
  step_plan_selected BOOLEAN DEFAULT FALSE,
  
  -- Metadata
  current_step INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policy
ALTER TABLE onboarding_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own onboarding" ON onboarding_state
  USING (user_id = auth.uid());

-- Auto-create on signup trigger
CREATE OR REPLACE FUNCTION create_onboarding_state()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO onboarding_state (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_profile_created
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_onboarding_state();
```

---

## 📊 Statistik

| Kategorie | Tasks | Aufwand |
|-----------|-------|---------|
| Infrastruktur | 5 | ~10h |
| Welcome Modal | 5 | ~9h |
| Empty States | 5 | ~6h |
| API Key Guide | 5 | ~8h |
| Playground Quickstart | 4 | ~6h |
| Progress Tracker | 4 | ~7h |
| **TOTAL** | **28** | **~46h (~6 Tage)** |

---

## 🚀 MVP-Empfehlung

> [!TIP]
> **MVP (Phase 1):** Die folgenden Features für erste Version:

| Feature | Tasks | Aufwand |
|---------|-------|---------|
| Welcome Modal (Basic) | 3 | 6h |
| Empty States | 4 | 5h |
| Progress Tracker (Simple) | 2 | 4h |
| **MVP Total** | **9** | **~15h (2 Tage)** |

---

## ✅ Verification Checklist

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

## 🔗 Verwandte Dokumente

- [TASKS.md](TASKS.md) - Hauptaufgabenliste
- [docs/PROJEKTPLAN.md](PROJEKTPLAN.md) - Master Project Plan
- [docs/ONBOARDING_GUIDE.md](ONBOARDING_GUIDE.md) - User Onboarding Dokumentation
