# Implementierungsplan: Admin Playground & User Proxy-Konfiguration

## Übersicht

### Admin: Erweiterter AI Playground (Direkter API-Test)
- Chat-Interface mit Verlauf
- LLM-Auswahl mit dynamischer Konfiguration
- Echtzeit-Parameter-Anpassung
- Code-Beispiel-Generator (Python, TypeScript, cURL, PHP, N8N, Make.com)
- Request/Response-Anzeige

### User: Proxy-Konfiguration (API-Einstellungen für eigene Anwendung)
- Privacy Shield Einstellungen
- Eigene Regex-Regeln für PII-Filterung
- Model-Präferenzen
- Code-Beispiel-Generator für Proxy-Endpoint
- Test-Funktion mit Anonymisierungs-Feedback

---

## Phase 1: Admin Playground Erweiterung

### 1.1 Neue Dateistruktur
```
frontend/src/
├── app/(admin)/admin/playground/
│   └── page.tsx                    # Erweiterte Playground-Seite
├── components/admin/playground/
│   ├── ChatWindow.tsx              # Chat-Verlauf mit Nachrichten
│   ├── MessageBubble.tsx           # Einzelne Nachricht (User/Assistant)
│   ├── ModelSelector.tsx           # LLM-Auswahl Dropdown
│   ├── ConfigPanel.tsx             # Rechte Seite: Parameter + Code
│   ├── ParameterControls.tsx       # Temperature, Max Tokens, etc.
│   ├── CodeExamples.tsx            # Code-Generator mit Tabs
│   └── RequestResponseView.tsx     # Raw Request/Response Anzeige
├── lib/actions/admin/
│   └── playground.ts               # Erweiterte Server Actions
└── lib/code-templates/
    ├── python.ts                   # Python Code-Template
    ├── typescript.ts               # TypeScript/Node.js Template
    ├── curl.ts                     # cURL Template
    ├── php.ts                      # PHP Template
    ├── n8n.ts                      # N8N HTTP Request Node
    └── make.ts                     # Make.com HTTP Module
```

### 1.2 Admin Playground Features

#### Chat-Interface (Links)
- Scrollbarer Chat-Verlauf
- User-Nachrichten rechts (blau)
- Assistant-Nachrichten links (grau)
- Typing-Indicator während Generierung
- Token-Count pro Nachricht
- Timestamp

#### LLM-Auswahl (Unterhalb Chat)
- Dropdown mit allen konfigurierten Providern/Modellen
- Gruppiert nach Provider
- Zeigt: Modellname, Kosten/1K Tokens, EU-Flag

#### Konfigurationspanel (Rechts)
```
┌─────────────────────────────────────┐
│ Konfiguration                       │
├─────────────────────────────────────┤
│ Model: Claude 3.5 Sonnet       [▼] │
│ Provider: Anthropic                 │
│ EU-Compliant: ✓                     │
│                                     │
│ ─────────────────────────────────── │
│ Parameter                           │
│                                     │
│ Temperature          [0.7_____]  ℹ️ │
│ Kreativität (0=deterministisch,     │
│ 1=kreativ, 2=sehr kreativ)          │
│                                     │
│ Max Tokens           [4096____]  ℹ️ │
│ Maximale Antwortlänge               │
│                                     │
│ Top P                [0.9_____]  ℹ️ │
│ Nucleus Sampling Schwellenwert      │
│                                     │
│ System Prompt        [________]     │
│ Verhaltensanweisung für das Modell  │
│                                     │
│ ─────────────────────────────────── │
│ Code-Beispiele                      │
│ [Python][TypeScript][cURL][PHP]     │
│ [N8N][Make.com]                     │
│                                     │
│ ```python                           │
│ from anthropic import Anthropic     │
│ client = Anthropic(api_key="...")   │
│ message = client.messages.create(   │
│   model="claude-3-5-sonnet-...",    │
│   max_tokens=4096,                  │
│   temperature=0.7,                  │
│   messages=[{"role": "user",...}]   │
│ )                                   │
│ ```                          [Copy] │
│                                     │
│ ─────────────────────────────────── │
│ Letzter Request                     │
│ Tokens: 1,234 (In: 234, Out: 1,000) │
│ Dauer: 2.3s                         │
│ Kosten: €0.0234                     │
│ [Raw Request] [Raw Response]        │
└─────────────────────────────────────┘
```

---

## Phase 2: User Proxy-Konfiguration

### 2.1 Neue Dateistruktur
```
frontend/src/
├── app/(dashboard)/
│   └── proxy-config/
│       └── page.tsx                # Proxy-Konfigurations-Seite
├── components/dashboard/proxy/
│   ├── PrivacyShieldSettings.tsx   # PII-Filter Einstellungen
│   ├── CustomRegexRules.tsx        # Eigene Regex-Regeln
│   ├── ModelPreferences.tsx        # Standard-Modell, Fallback
│   ├── ProxyCodeExamples.tsx       # Code für Proxy-Endpoint
│   ├── ProxyTestPanel.tsx          # Test-Anfrage mit Feedback
│   └── ApiEndpointInfo.tsx         # Endpoint-URL, API-Key Info
├── lib/actions/dashboard/
│   └── proxy-config.ts             # Server Actions für User-Config
└── lib/code-templates/
    └── proxy/
        ├── python.ts               # Python mit Proxy-URL
        ├── typescript.ts           # TypeScript mit Proxy
        ├── curl.ts                 # cURL mit Proxy
        ├── php.ts                  # PHP mit Proxy
        ├── n8n.ts                  # N8N für Proxy
        └── make.ts                 # Make.com für Proxy
```

### 2.2 User Proxy-Konfiguration Features

#### Layout
```
┌─────────────────────────────────────────────────────────────────────────┐
│ API Konfiguration                                                 [?]  │
├─────────────────────────────────────┬───────────────────────────────────┤
│ Privacy Shield                      │ Dein API Endpoint                 │
│ ─────────────────────────────────── │ ─────────────────────────────────  │
│ Basis-Filter                        │ https://api.ai-orchestra.com/v1  │
│ [✓] E-Mail Adressen                │                                   │
│ [✓] Telefonnummern                 │ API Key: sk-ao-...xxx    [Copy]  │
│ [✓] IBAN / Bankdaten               │ [Neuen Key erstellen]             │
│ [✓] Kreditkartennummern            │                                   │
│ [ ] Namen (experimentell)          │ ─────────────────────────────────  │
│ [ ] Adressen (experimentell)       │ Code-Beispiele                    │
│                                     │ [Python][TypeScript][cURL]        │
│ ─────────────────────────────────── │ [PHP][N8N][Make.com]              │
│ Eigene Regex-Regeln                 │                                   │
│ ┌─────────────────────────────────┐│ ```python                         │
│ │ + Neue Regel hinzufügen         ││ # OpenAI-kompatible API           │
│ │                                 ││ from openai import OpenAI         │
│ │ [Steuernummer]                  ││                                   │
│ │ Pattern: DE\d{9}                ││ client = OpenAI(                  │
│ │ Ersetzung: [STEUER_ID]    [✎][🗑]│ │   api_key="sk-ao-...",           │
│ │                                 ││   base_url="https://api..."       │
│ │ [Kundennummer]                  ││ )                                 │
│ │ Pattern: KD-\d{6}               ││                                   │
│ │ Ersetzung: [KUNDEN_NR]    [✎][🗑]│ │ # Privacy Shield aktiv!          │
│ └─────────────────────────────────┘│ response = client.chat.completions│
│                                     │   .create(                        │
│ ─────────────────────────────────── │   model="claude-3-5-sonnet",     │
│ Model-Einstellungen                 │   messages=[...]                  │
│ Standard-Modell: [Claude 3.5   ▼]  │ )                                 │
│ Fallback-Modell: [GPT-4o       ▼]  │ ```                        [Copy] │
│ Max Tokens:      [4096_________]   │                                   │
│ Temperature:     [0.7__________]   │ ─────────────────────────────────  │
│                                     │ Test-Anfrage                      │
│                                     │ ┌─────────────────────────────┐  │
│                                     │ │ Hallo, meine E-Mail ist     │  │
│                                     │ │ max@beispiel.de und meine   │  │
│                                     │ │ IBAN ist DE89370400440...   │  │
│                                     │ └─────────────────────────────┘  │
│                                     │ [Test senden]                     │
│                                     │                                   │
│                                     │ Ergebnis:                         │
│                                     │ ✓ 2 PII-Elemente gefunden        │
│                                     │   • E-Mail: max@beispiel.de      │
│                                     │   • IBAN: DE89370400440...       │
│                                     │ ✓ Anonymisiert gesendet          │
│                                     │ ✓ Antwort erhalten               │
│                                     │ Kosten: 0.003 Credits             │
└─────────────────────────────────────┴───────────────────────────────────┘
```

---

## Phase 3: Gemeinsame Komponenten

### 3.1 Code-Template-System
```typescript
// lib/code-templates/types.ts
interface CodeTemplate {
  language: string
  label: string
  icon: string
  generate: (config: TemplateConfig) => string
}

interface TemplateConfig {
  // Für Admin (direkt)
  provider?: string
  model: string
  apiKey: string
  baseUrl: string
  temperature: number
  maxTokens: number
  systemPrompt?: string

  // Für User (Proxy)
  proxyUrl?: string
  proxyApiKey?: string
  privacyShieldEnabled?: boolean
}
```

### 3.2 Code-Beispiele

#### Python (Admin - Direkt)
```python
from anthropic import Anthropic

client = Anthropic(api_key="sk-ant-...")

message = client.messages.create(
    model="claude-3-5-sonnet-20241022",
    max_tokens=4096,
    temperature=0.7,
    system="Du bist ein hilfreicher Assistent.",
    messages=[
        {"role": "user", "content": "Hallo!"}
    ]
)
print(message.content[0].text)
```

#### Python (User - Proxy)
```python
from openai import OpenAI

# AI Orchestra Proxy (OpenAI-kompatibel)
client = OpenAI(
    api_key="sk-ao-xxx",  # Dein AI Orchestra API Key
    base_url="https://api.ai-orchestra.com/v1"
)

# Privacy Shield filtert automatisch PII!
response = client.chat.completions.create(
    model="claude-3-5-sonnet",  # Wird über Proxy geroutet
    messages=[
        {"role": "user", "content": "Analysiere diesen Text..."}
    ],
    max_tokens=4096,
    temperature=0.7
)
print(response.choices[0].message.content)
```

#### N8N HTTP Request (User - Proxy)
```json
{
  "nodes": [
    {
      "name": "AI Orchestra",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "method": "POST",
        "url": "https://api.ai-orchestra.com/v1/chat/completions",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [
            { "name": "Content-Type", "value": "application/json" }
          ]
        },
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            { "name": "model", "value": "claude-3-5-sonnet" },
            { "name": "messages", "value": "={{ $json.messages }}" },
            { "name": "max_tokens", "value": "4096" }
          ]
        }
      }
    }
  ]
}
```

---

## Phase 4: Backend API Erweiterungen

### 4.1 Neue Endpoints (falls nicht vorhanden)
```
# User Proxy-Konfiguration
GET  /api/v1/user/proxy-config          # Aktuelle Konfiguration abrufen
PUT  /api/v1/user/proxy-config          # Konfiguration speichern
POST /api/v1/user/proxy-config/test     # Test-Anfrage über Proxy

# User Custom Regex Rules
GET  /api/v1/user/privacy-rules         # Eigene Regeln abrufen
POST /api/v1/user/privacy-rules         # Neue Regel erstellen
PUT  /api/v1/user/privacy-rules/:id     # Regel aktualisieren
DELETE /api/v1/user/privacy-rules/:id   # Regel löschen
```

### 4.2 Datenmodell
```typescript
// User Proxy Configuration
interface UserProxyConfig {
  id: string
  userId: string

  // Privacy Shield
  privacyShield: {
    enabled: boolean
    filterEmail: boolean
    filterPhone: boolean
    filterIban: boolean
    filterCreditCard: boolean
    filterNames: boolean
    filterAddresses: boolean
  }

  // Custom Rules
  customRules: CustomRegexRule[]

  // Model Preferences
  defaultModel: string
  fallbackModel?: string
  maxTokens: number
  temperature: number

  createdAt: Date
  updatedAt: Date
}

interface CustomRegexRule {
  id: string
  name: string           // z.B. "Steuernummer"
  pattern: string        // z.B. "DE\d{9}"
  replacement: string    // z.B. "[STEUER_ID]"
  enabled: boolean
  createdAt: Date
}
```

---

## Implementierungsreihenfolge

### Schritt 1: Code-Template-System (Shared)
1. `lib/code-templates/types.ts` - TypeScript Interfaces
2. `lib/code-templates/python.ts` - Python Templates
3. `lib/code-templates/typescript.ts` - TypeScript Templates
4. `lib/code-templates/curl.ts` - cURL Templates
5. `lib/code-templates/php.ts` - PHP Templates
6. `lib/code-templates/n8n.ts` - N8N Templates
7. `lib/code-templates/make.ts` - Make.com Templates
8. `components/shared/CodeExamples.tsx` - Wiederverwendbare Komponente

### Schritt 2: Admin Playground Erweiterung
1. `components/admin/playground/ChatWindow.tsx`
2. `components/admin/playground/MessageBubble.tsx`
3. `components/admin/playground/ConfigPanel.tsx`
4. `components/admin/playground/ParameterControls.tsx`
5. Aktualisierung `app/(admin)/admin/playground/page.tsx`
6. Erweiterung `lib/actions/admin/playground.ts`

### Schritt 3: User Proxy-Konfiguration
1. `lib/actions/dashboard/proxy-config.ts` - Server Actions
2. `components/dashboard/proxy/PrivacyShieldSettings.tsx`
3. `components/dashboard/proxy/CustomRegexRules.tsx`
4. `components/dashboard/proxy/ModelPreferences.tsx`
5. `components/dashboard/proxy/ProxyTestPanel.tsx`
6. `components/dashboard/proxy/ApiEndpointInfo.tsx`
7. `app/(dashboard)/proxy-config/page.tsx` - Hauptseite
8. Sidebar-Navigation aktualisieren

### Schritt 4: Integration & Testing
1. Help-Content für neue Seiten
2. TypeScript-Prüfung
3. Responsive Design
4. E2E Tests

---

## Geschätzte Dateien

| Bereich | Neue Dateien | Geänderte Dateien |
|---------|--------------|-------------------|
| Code-Templates | 8 | 0 |
| Admin Playground | 5 | 2 |
| User Proxy-Config | 7 | 2 |
| Shared Components | 1 | 0 |
| **Gesamt** | **21** | **4** |

---

## Nächste Schritte

1. ✅ Plan erstellt
2. ⏳ Code-Template-System implementieren
3. ⏳ Admin Playground erweitern
4. ⏳ User Proxy-Konfiguration erstellen
5. ⏳ Navigation aktualisieren
6. ⏳ Help-Content hinzufügen
