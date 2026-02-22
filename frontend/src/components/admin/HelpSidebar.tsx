'use client'

import { useEffect, useState } from 'react'
import { useLocale } from 'next-intl'
import { X, ChevronRight, ChevronLeft, BookOpen, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useHelp, HelpPage } from '@/contexts/HelpContext'
import { cn } from '@/lib/utils'

// Help content for each page in both languages
const helpContent: Record<string, Record<HelpPage, { title: string; content: string }>> = {
  de: {
    'admin-overview': {
      title: 'Admin-Bereich',
      content: `
## Willkommen im Admin-Bereich

Der Admin-Bereich ermöglicht Ihnen die vollständige Kontrolle über Ihre AI Orchestra Gateway Installation.

### Hauptfunktionen

- **LLM Konfiguration**: Verwalten Sie AI Provider und Modelle
- **AI Playground**: Testen Sie AI-Modelle interaktiv
- **Privacy Shield**: Konfigurieren Sie Datenschutzregeln
- **Mandanten**: Verwalten Sie Multi-Tenant-Umgebungen
- **Benutzer**: Administrieren Sie Benutzerkonten
- **Audit-Logs**: Überwachen Sie alle Systemaktivitäten

### Schnellstart

1. Beginnen Sie mit der **LLM Konfiguration** um Provider einzurichten
2. Testen Sie die Konfiguration im **AI Playground**
3. Aktivieren Sie den **Privacy Shield** für Datenschutz

### Hilfe & Support

Bei Fragen wenden Sie sich an den technischen Support oder konsultieren Sie die Online-Dokumentation.
      `,
    },
    'llm-config': {
      title: 'LLM Provider Konfiguration',
      content: `
## LLM Provider Konfiguration

Verwalten Sie hier Ihre AI Provider und die verfügbaren Modelle.

### Provider hinzufügen

1. Klicken Sie auf **"+ Provider hinzufügen"**
2. Wählen Sie den Provider-Typ (Anthropic, OpenAI, Vertex AI, etc.)
3. Geben Sie die API-Credentials ein
4. Konfigurieren Sie die gewünschten Modelle

### Provider-Einstellungen

| Einstellung | Beschreibung |
|-------------|--------------|
| **Aktiv** | Provider für Anfragen aktivieren/deaktivieren |
| **Nur EU** | Beschränkt Anfragen auf EU-Rechenzentren (DSGVO) |
| **Base URL** | API-Endpunkt des Providers |
| **Modelle** | Verfügbare AI-Modelle dieses Providers |

### Unterstützte Provider

- **Anthropic**: Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Haiku
- **Scaleway**: Llama 3.1 8B, Llama 3.3 70B (EU-gehostet)
- **Vertex AI**: Gemini 1.5 Flash, Gemini 1.5 Pro, Claude via Vertex
- **OpenAI**: GPT-4o, GPT-4 Turbo, GPT-3.5 Turbo

### Best Practices

- Aktivieren Sie **"Nur EU"** für DSGVO-konforme Verarbeitung
- Konfigurieren Sie mehrere Provider für Failover
- Deaktivieren Sie ungenutzte Modelle zur Kostenkontrolle

### Fehlerbehebung

**Provider nicht erreichbar:**
- Überprüfen Sie die API-Credentials
- Prüfen Sie die Netzwerkverbindung
- Kontrollieren Sie API-Kontingente
      `,
    },
    playground: {
      title: 'AI Playground',
      content: `
## AI Playground

Testen Sie AI-Modelle interaktiv und vergleichen Sie deren Antworten.

### Verwendung

1. **Modell auswählen**: Wählen Sie ein konfiguriertes AI-Modell
2. **Prompt eingeben**: Schreiben Sie Ihre Anfrage
3. **Senden**: Klicken Sie auf "Senden" oder drücken Sie Enter
4. **Analysieren**: Bewerten Sie Qualität, Geschwindigkeit und Kosten

### Parameter

| Parameter | Beschreibung | Empfohlen |
|-----------|--------------|-----------|
| **Temperature** | Kreativität (0-1) | 0.7 für Balance |
| **Max Tokens** | Maximale Antwortlänge | 1000-4000 |
| **Top P** | Nucleus Sampling | 0.9 |
| **System Prompt** | Verhaltensanweisung | Kontext definieren |

### Anwendungsfälle

- **Modellvergleich**: Testen Sie denselben Prompt mit verschiedenen Modellen
- **Prompt Engineering**: Optimieren Sie Ihre Prompts
- **Kostenanalyse**: Vergleichen Sie Token-Verbrauch
- **Qualitätssicherung**: Validieren Sie Modellantworten

### Tipps

- Nutzen Sie den **System Prompt** für konsistente Antworten
- Testen Sie **Edge Cases** vor dem Produktiveinsatz
- Dokumentieren Sie erfolgreiche Prompts

### Token-Kosten

Die Kosten werden in Echtzeit angezeigt basierend auf:
- Input Tokens (Ihre Anfrage)
- Output Tokens (AI-Antwort)
- Modell-spezifische Preise
      `,
    },
    'privacy-shield': {
      title: 'Privacy Shield',
      content: `
## Privacy Shield

Schützen Sie sensible Daten automatisch vor der Übermittlung an AI Provider.

### Funktionsweise

Der Privacy Shield analysiert alle ausgehenden Anfragen und:
1. **Erkennt** personenbezogene Daten (PII)
2. **Maskiert** oder entfernt sensitive Informationen
3. **Protokolliert** Datenschutz-Ereignisse
4. **Rekonstruiert** Originaldaten in der Antwort (optional)

### Erkannte Datentypen

| Typ | Beispiel | Aktion |
|-----|----------|--------|
| **E-Mail** | max@beispiel.de | [EMAIL_REDACTED] |
| **Telefon** | +49 123 456789 | [PHONE_REDACTED] |
| **IBAN** | DE89370400440532013000 | [IBAN_REDACTED] |
| **Kreditkarte** | 4111-1111-1111-1111 | [CC_REDACTED] |
| **Name** | Max Mustermann | [NAME_REDACTED] |
| **Adresse** | Musterstr. 1, 12345 Berlin | [ADDRESS_REDACTED] |

### Konfiguration

- **Erkennungslevel**: Strikt / Normal / Minimal
- **Aktionen**: Maskieren / Entfernen / Warnen
- **Ausnahmen**: Definieren Sie erlaubte Muster
- **Logging**: Detaillierte Protokollierung aktivieren

### DSGVO-Konformität

Der Privacy Shield unterstützt DSGVO-Compliance durch:
- Keine Speicherung von PII bei AI Providern
- Audit-Trail aller Datenschutz-Aktionen
- Konfigurierbare Datenminimierung
- EU-Hosting-Option bei allen Providern

### Test-Modus

Nutzen Sie den Test-Bereich um:
- Beispieltexte zu prüfen
- Erkennungsregeln zu validieren
- Maskierungsqualität zu bewerten
      `,
    },
    tenants: {
      title: 'Mandantenverwaltung',
      content: `
## Mandantenverwaltung

Verwalten Sie Multi-Tenant-Umgebungen für verschiedene Kunden oder Abteilungen.

### Mandant erstellen

1. Klicken Sie auf **"+ Neuer Mandant"**
2. Vergeben Sie einen eindeutigen Namen
3. Konfigurieren Sie Kontingente und Limits
4. Weisen Sie Benutzer zu

### Mandanten-Einstellungen

| Einstellung | Beschreibung |
|-------------|--------------|
| **Name** | Anzeigename des Mandanten |
| **Slug** | URL-freundlicher Identifier |
| **Credits** | Verfügbares Guthaben |
| **Rate Limit** | Anfragen pro Minute |
| **Aktiv** | Mandant aktivieren/deaktivieren |

### Isolation

Jeder Mandant hat:
- **Eigene API-Keys**: Getrennte Authentifizierung
- **Separate Credits**: Unabhängiges Kontingent
- **Eigene Logs**: Isolierte Audit-Trails
- **Individuelle Limits**: Anpassbare Rate Limits

### Abrechnung

- Credits werden pro Mandant verwaltet
- Automatische Benachrichtigung bei niedrigem Guthaben
- Detaillierte Nutzungsberichte pro Mandant
- Export für Rechnungsstellung

### Best Practices

- Verwenden Sie sprechende Namen für Mandanten
- Setzen Sie realistische Limits
- Überwachen Sie die Nutzung regelmäßig
- Dokumentieren Sie Mandanten-Vereinbarungen
      `,
    },
    users: {
      title: 'Benutzerverwaltung',
      content: `
## Benutzerverwaltung

Administrieren Sie Benutzerkonten und deren Berechtigungen.

### Benutzer anlegen

1. Klicken Sie auf **"+ Neuer Benutzer"**
2. Geben Sie E-Mail-Adresse und Name ein
3. Wählen Sie die Rolle (User/Admin/Superadmin)
4. Weisen Sie einen Mandanten zu (optional)

### Rollen & Berechtigungen

| Rolle | Berechtigungen |
|-------|----------------|
| **User** | API-Zugriff, eigene Keys verwalten |
| **Admin** | Mandanten verwalten, Benutzer anlegen |
| **Superadmin** | Vollzugriff, System-Konfiguration |

### Sicherheit

- **Zwei-Faktor-Authentifizierung**: Optional aktivierbar
- **Passwort-Richtlinien**: Mindestanforderungen konfigurierbar
- **Session-Management**: Automatisches Timeout
- **IP-Whitelist**: Zugriffsbeschränkung möglich

### Benutzeraktionen

- **Deaktivieren**: Temporäre Sperrung
- **Löschen**: Permanente Entfernung
- **Passwort zurücksetzen**: E-Mail-Link senden
- **Rolle ändern**: Berechtigungen anpassen

### Audit

Alle Benutzeraktionen werden protokolliert:
- Anmeldungen und Abmeldungen
- Konfigurationsänderungen
- API-Schlüssel-Erstellung
- Fehlerhafte Anmeldeversuche
      `,
    },
    'audit-logs': {
      title: 'Audit-Logs',
      content: `
## Audit-Logs

Überwachen Sie alle Systemaktivitäten und Benutzeraktionen.

### Log-Kategorien

| Kategorie | Beschreibung |
|-----------|--------------|
| **AUTH** | Anmeldungen, Abmeldungen, Auth-Fehler |
| **API** | API-Aufrufe, Responses, Fehler |
| **ADMIN** | Konfigurationsänderungen |
| **BILLING** | Credit-Transaktionen |
| **PRIVACY** | Datenschutz-Ereignisse |

### Filteroptionen

- **Zeitraum**: Letzte Stunde bis individuell
- **Benutzer**: Spezifische Benutzer filtern
- **Mandant**: Nach Mandant filtern
- **Kategorie**: Log-Typ auswählen
- **Schweregrad**: Info, Warning, Error

### Export

Logs können exportiert werden als:
- **CSV**: Für Tabellenkalkulationen
- **JSON**: Für automatisierte Verarbeitung
- **PDF**: Für Compliance-Berichte

### Aufbewahrung

- Standard: 90 Tage
- Konfigurierbar pro Mandant
- Archivierung möglich
- DSGVO-konforme Löschung

### Compliance

Die Audit-Logs erfüllen Anforderungen für:
- DSGVO Art. 30 (Verarbeitungsverzeichnis)
- ISO 27001 (Informationssicherheit)
- SOC 2 (Service Organization Controls)

### Echtzeit-Monitoring

- Live-Ansicht neuer Einträge
- Alarm-Konfiguration möglich
- Dashboard-Widgets verfügbar
      `,
    },
    analytics: {
      title: 'Analytics',
      content: `
## Analytics

Analysieren Sie Nutzungsmuster, Kosten und Performance.

### Dashboard-Übersicht

- **Anfragen**: Gesamtanzahl und Trend
- **Tokens**: Verbrauch über Zeit
- **Kosten**: Akkumulierte Ausgaben
- **Latenz**: Durchschnittliche Antwortzeit

### Metriken

| Metrik | Beschreibung |
|--------|--------------|
| **Request Count** | Anzahl API-Anfragen |
| **Token Usage** | Input + Output Tokens |
| **Cost** | Berechnete Kosten in EUR |
| **Latency** | Zeit bis zur Antwort (ms) |
| **Error Rate** | Prozent fehlerhafter Anfragen |

### Zeiträume

- Letzte 24 Stunden
- Letzte 7 Tage
- Letzter Monat
- Benutzerdefiniert

### Gruppierung

Daten können gruppiert werden nach:
- **Modell**: Vergleich zwischen Modellen
- **Provider**: Provider-übergreifende Analyse
- **Mandant**: Nutzung pro Kunde
- **Benutzer**: Individuelle Nutzung

### Reports

- **Automatische Reports**: Wöchentlich/Monatlich per E-Mail
- **Benutzerdefiniert**: Eigene Metriken zusammenstellen
- **Export**: PDF, CSV, Excel

### Optimierungshinweise

Das System gibt Empfehlungen für:
- Kostengünstigere Modelle
- Optimale Token-Limits
- Cache-Nutzung
- Rate Limit Anpassungen
      `,
    },
    billing: {
      title: 'Abrechnung',
      content: `
## Abrechnung

Verwalten Sie Credits, Transaktionen und Rechnungen.

### Credit-System

AI Orchestra verwendet ein Credit-basiertes Abrechnungssystem:
- Credits werden pro Token berechnet
- Verschiedene Modelle haben unterschiedliche Preise
- Credits können aufgeladen werden
- Automatische Warnung bei niedrigem Guthaben

### Transaktionstypen

| Typ | Beschreibung |
|-----|--------------|
| **CHARGE** | Credit-Aufladung |
| **USAGE** | Verbrauch durch API-Nutzung |
| **REFUND** | Rückerstattung |
| **ADJUSTMENT** | Manuelle Korrektur |

### Guthaben aufladen

1. Wählen Sie einen Betrag
2. Wählen Sie die Zahlungsmethode
3. Bestätigen Sie die Transaktion
4. Credits werden sofort gutgeschrieben

### Rechnungen

- Automatische monatliche Rechnungen
- Download als PDF
- Detaillierte Aufschlüsselung
- Steuerkonform (Reverse Charge für EU)

### Warnungen

- **Niedrig**: Unter 1000 Credits
- **Kritisch**: Unter 100 Credits
- **Erschöpft**: 0 Credits (API blockiert)

### Best Practices

- Aktivieren Sie automatische Aufladung
- Setzen Sie Budget-Limits pro Mandant
- Überwachen Sie ungewöhnliche Nutzung
- Planen Sie Credits basierend auf historischen Daten
      `,
    },
    pricing: {
      title: 'Model Pricing',
      content: `
## Model Pricing

Konfigurieren Sie Preise für AI-Modelle und Token-Kosten.

### Preisstruktur

| Komponente | Beschreibung |
|------------|--------------|
| **Input Price** | Kosten pro 1K Input Tokens |
| **Output Price** | Kosten pro 1K Output Tokens |
| **Markup** | Aufschlag auf Provider-Preise |
| **Währung** | EUR oder USD |

### Preise festlegen

1. Wählen Sie ein Modell
2. Geben Sie Input/Output Preise ein
3. Definieren Sie optional einen Markup
4. Speichern Sie die Konfiguration

### Markup-Strategie

- **Kostendeckend**: 1.0x Provider-Preis
- **Standard**: 1.2x-1.5x für Infrastrukturkosten
- **Premium**: 2x+ für Enterprise-Support

### Preisübersicht

| Modell | Input (1K) | Output (1K) |
|--------|------------|-------------|
| Claude 3.5 Sonnet | €0.003 | €0.015 |
| Claude 3 Opus | €0.015 | €0.075 |
| GPT-4o | €0.005 | €0.015 |
| Llama 3.1 70B | €0.0009 | €0.0009 |

### Historische Preise

- Preisänderungen werden protokolliert
- Rückwirkende Anpassung möglich
- Versionierung für Compliance

### Best Practices

- Überprüfen Sie Provider-Preise regelmäßig
- Kalkulieren Sie Infrastrukturkosten ein
- Bieten Sie Mengenrabatte an
- Kommunizieren Sie Preisänderungen transparent
      `,
    },
    licenses: {
      title: 'Lizenzverwaltung',
      content: `
## Lizenzverwaltung

Verwalten Sie Software-Lizenzen und Aktivierungen.

### Lizenztypen

| Typ | Beschreibung |
|-----|--------------|
| **Trial** | 14 Tage Testversion |
| **Standard** | Basisfunktionen |
| **Professional** | Erweiterte Features |
| **Enterprise** | Vollzugriff + Support |

### Lizenz aktivieren

1. Geben Sie den Lizenzschlüssel ein
2. Verifizieren Sie die Aktivierung
3. Konfigurieren Sie lizenzierte Features
4. Bestätigen Sie die Nutzungsbedingungen

### Feature-Matrix

| Feature | Trial | Standard | Pro | Enterprise |
|---------|-------|----------|-----|------------|
| API-Zugriff | x | x | x | x |
| Multi-Tenant | - | x | x | x |
| Privacy Shield | - | - | x | x |
| SSO/SAML | - | - | - | x |
| Premium Support | - | - | - | x |

### Lizenzinformationen

- **Gültig bis**: Ablaufdatum
- **Aktivierungen**: Genutzte von erlaubten
- **Features**: Freigeschaltete Funktionen
- **Support-Level**: Inkludierter Support

### Verlängerung

- Automatische Benachrichtigung 30 Tage vor Ablauf
- Nahtlose Verlängerung möglich
- Upgrade-Optionen verfügbar

### Compliance

- Lizenznutzung wird protokolliert
- Audit-Reports auf Anfrage
- Enterprise Agreement Support
      `,
    },
    settings: {
      title: 'Einstellungen',
      content: `
## Einstellungen

Konfigurieren Sie systemweite Einstellungen und Präferenzen.

### Allgemein

- **System-Name**: Anzeigename der Installation
- **Standard-Sprache**: DE oder EN
- **Zeitzone**: Für Logs und Reports
- **Wartungsmodus**: System temporär sperren

### Sicherheit

| Einstellung | Beschreibung |
|-------------|--------------|
| **Session Timeout** | Automatische Abmeldung |
| **2FA erzwingen** | Zwei-Faktor für alle Admins |
| **IP Whitelist** | Erlaubte IP-Adressen |
| **API Rate Limit** | Globales Request-Limit |

### E-Mail

- **SMTP-Server**: Ausgangsserver
- **Absender**: Standard-E-Mail-Adresse
- **Templates**: E-Mail-Vorlagen anpassen

### Benachrichtigungen

- **System-Alerts**: An Admins senden
- **Billing-Warnungen**: Bei niedrigem Guthaben
- **Sicherheits-Events**: Bei verdächtigen Aktivitäten

### Backup

- **Automatisch**: Tägliche Sicherung
- **Manuell**: On-Demand Backup
- **Retention**: Aufbewahrungsdauer

### API

- **Versioning**: API-Version auswählen
- **CORS**: Erlaubte Origins
- **Rate Limiting**: Konfiguration

### Erweitert

- **Debug-Modus**: Detaillierte Logs
- **Cache**: Cache-Einstellungen
- **Performance**: Optimierungsoptionen
      `,
    },
    'proxy-config': {
      title: 'API Konfiguration',
      content: `
## API Konfiguration

Konfigurieren Sie Ihren Proxy-Zugang und Privacy Shield für sichere AI-Nutzung.

### Privacy Shield

Der Privacy Shield schützt sensible Daten automatisch:

| Filter | Beschreibung |
|--------|--------------|
| **E-Mail** | max@beispiel.de → [EMAIL_REDACTED] |
| **Telefon** | +49 123 456789 → [PHONE_REDACTED] |
| **IBAN** | DE89... → [IBAN_REDACTED] |
| **Kreditkarte** | 4111-... → [CC_REDACTED] |
| **Namen** | Max Mustermann → [NAME_REDACTED] |
| **Adressen** | Musterstr. 1 → [ADDRESS_REDACTED] |

### Eigene Regex-Regeln

Erstellen Sie branchenspezifische Regeln:

1. Klicken Sie auf **"Regel hinzufügen"**
2. Geben Sie einen Namen ein (z.B. "Steuernummer")
3. Definieren Sie das Regex-Muster
4. Wählen Sie den Ersetzungstext

**Beispiele:**
- Steuernummer: \`\\d{2}/\\d{3}/\\d{5}\`
- Kundennummer: \`KD-\\d{6}\`
- Vertragsnummer: \`VTR-[A-Z]{2}\\d{8}\`

### Model-Einstellungen

| Parameter | Beschreibung | Standard |
|-----------|--------------|----------|
| **Standard-Modell** | Bevorzugtes AI-Modell | claude-3-5-sonnet |
| **Fallback-Modell** | Alternative bei Ausfall | - |
| **Max Tokens** | Maximale Antwortlänge | 4096 |
| **Temperature** | Kreativität (0-1.5) | 0.7 |

### API-Endpunkt

Ihre Proxy-URL für die Integration:

\`\`\`
https://api.ai-orchestra.com/v1
\`\`\`

**Wichtig:** Verwenden Sie immer Ihren API-Key und niemals den direkten Provider-Key!

### Test-Bereich

Testen Sie den Privacy Shield:

1. Geben Sie Beispieltext mit PII ein
2. Klicken Sie auf **"Test senden"**
3. Überprüfen Sie die erkannten Daten
4. Validieren Sie den anonymisierten Text

### Code-Beispiele

Nutzen Sie die bereitgestellten Beispiele für:
- **Python**: Mit OpenAI SDK
- **TypeScript**: Mit fetch oder SDK
- **cURL**: Für Kommandozeile
- **PHP**: Native Implementierung
- **N8N**: Workflow-Automation
- **Make.com**: Low-Code Integration
      `,
    },
    'dashboard-overview': {
      title: 'Dashboard',
      content: `
## Dashboard Übersicht

Willkommen im AI Orchestra Dashboard. Hier verwalten Sie Ihren API-Zugang.

### Hauptbereiche

- **Dashboard**: Übersicht und Statistiken
- **API Keys**: Verwaltung Ihrer API-Schlüssel
- **API Konfiguration**: Privacy Shield und Einstellungen
- **Usage & Analytics**: Nutzungsstatistiken
- **Billing**: Guthaben und Rechnungen
- **Settings**: Kontoeinstellungen

### Schnellstart

1. Generieren Sie einen **API Key** unter "API Keys"
2. Konfigurieren Sie den **Privacy Shield** unter "API Konfiguration"
3. Kopieren Sie den **Code** aus den Beispielen
4. Integrieren Sie die API in Ihre Anwendung

### API-Integration

Verwenden Sie den Proxy-Endpunkt statt direkter Provider-APIs:

| Eigenschaft | Wert |
|-------------|------|
| **Base URL** | https://api.ai-orchestra.com/v1 |
| **Auth Header** | Authorization: Bearer YOUR_KEY |
| **Format** | OpenAI-kompatibel |

### Vorteile des Proxy

- **Datenschutz**: Automatische PII-Erkennung
- **Kostenkontrolle**: Einheitliche Abrechnung
- **Flexibilität**: Wechsel zwischen Providern
- **Monitoring**: Detaillierte Nutzungsstatistiken

### Support

Bei Fragen:
- Öffnen Sie die **Hilfe** (? Symbol)
- Kontaktieren Sie den Support
- Lesen Sie die Dokumentation
      `,
    },
    'marketing-analytics': {
      title: 'Website Analytics',
      content: `
## Website Analytics

DSGVO-konforme Besucherstatistiken ohne Cookies.

### Features

- **Echtzeit-Besucher**: Aktive Nutzer auf der Website
- **Pageviews**: Seitenaufrufe pro Tag/Woche/Monat
- **Top Pages**: Meistbesuchte Seiten
- **Referrer**: Woher kommen die Besucher
- **Geräte**: Desktop, Mobile, Tablet Verteilung
- **Länder**: Geografische Herkunft

### DSGVO-Konformität

- **Keine Cookies** - Kein Cookie-Banner nötig
- **Keine IP-Speicherung** - Vollständig anonymisiert
- **Session-Rotation** - Tägliche Erneuerung
- **Self-hosted** - Daten bleiben auf Ihrem Server

### Export

Exportieren Sie Daten als CSV oder JSON für weitere Analysen.
      `,
    },
    'marketing-seo': {
      title: 'SEO Control Center',
      content: `
## SEO Control Center

Verwalten Sie Ihre Suchmaschinenoptimierung.

### Features (Coming Soon)

- **Sitemap Manager** - Automatische sitemap.xml Generierung
- **Meta-Tag Editor** - Title, Description, OG Tags pro Seite
- **robots.txt Editor** - Crawler-Regeln konfigurieren
- **LLM SEO** - llms.txt für AI-Crawler (GPTBot, ClaudeBot)
- **Structured Data** - JSON-LD Schema Editor
- **Google Search Console** - Integration für Index-Status
      `,
    },
    'marketing-social': {
      title: 'Social Publishing',
      content: `
## Social Publishing

Posts erstellen und auf mehreren Plattformen veröffentlichen.

### Unterstützte Plattformen (Coming Soon)

- Facebook
- LinkedIn
- X (Twitter)
- Instagram
- Threads

### Features

- **Post Editor** - Rich Text mit Medien-Upload
- **Multi-Platform** - Ein Post, mehrere Plattformen
- **Scheduling** - Posts für später planen
- **Kalender-Ansicht** - Übersicht aller geplanten Posts
- **Analytics** - Reichweite und Engagement pro Post
- **Team-Workflow** - Entwürfe und Genehmigungen
- **KI-Assistent** - Text verbessern, Hashtags vorschlagen
      `,
    },
    'marketing-permissions': {
      title: 'Marketing-Berechtigungen',
      content: `
## Marketing-Berechtigungen

Verwalten Sie Zugriffsrechte für das Marketing-Team.

### Rollen

| Rolle | Beschreibung |
|-------|--------------|
| **Marketing Viewer** | Nur Ansehen aller Marketing-Daten |
| **Content Creator** | Kann Posts entwerfen (keine Veröffentlichung) |
| **Social Manager** | Voller Zugriff auf Social Publishing |
| **SEO Manager** | Voller Zugriff auf SEO Tools |
| **Marketing Admin** | Vollzugriff auf alle Funktionen |

### Berechtigungen

- **Analytics**: Ansehen, Exportieren
- **SEO**: Ansehen, Bearbeiten, Sitemap, robots.txt
- **Social**: Ansehen, Entwürfe, Veröffentlichen, Planen, Accounts

### Bulk-Zuweisung

Wählen Sie mehrere Benutzer und weisen Sie ihnen gleichzeitig eine Rolle zu.
      `,
    },
    'marketing-overview': {
      title: 'Marketing Dashboard',
      content: `
## Marketing Dashboard

Zentrale Übersicht über alle Marketing-Aktivitäten und -Metriken.

### Funktionen

- **Analytics**: Übersicht über Website-Traffic und Engagement
- **SEO**: Suchmaschinenoptimierung und Rankings
- **Social Media**: Verwaltung von Social Media Posts
      `,
    },
    'marketing-social-posts': {
      title: 'Social Media Posts',
      content: `
## Social Media Posts

Verwalten Sie Ihre Social Media Beiträge.

### Funktionen

- Erstellen und bearbeiten Sie Posts
- Planen Sie Veröffentlichungen
- Überwachen Sie den Status
      `,
    },
    'marketing-social-calendar': {
      title: 'Social Media Kalender',
      content: `
## Social Media Kalender

Planen Sie Ihre Social Media Posts im Kalender.

### Funktionen

- Kalenderansicht aller geplanten Posts
- Drag & Drop für Terminänderungen
- Übersicht nach Plattform
      `,
    },
    'marketing-social-approvals': {
      title: 'Post-Genehmigungen',
      content: `
## Post-Genehmigungen

Verwalten Sie den Genehmigungsprozess für Social Media Posts.

### Workflow

1. Content Creator erstellt Post
2. Manager prüft und genehmigt
3. Post wird veröffentlicht
      `,
    },
    'marketing-social-analytics': {
      title: 'Social Media Analytics',
      content: `
## Social Media Analytics

Analysieren Sie die Performance Ihrer Social Media Posts.

### Metriken

- Impressionen und Reichweite
- Engagement-Rate
- Klicks und Konversionen
      `,
    },
    'social-accounts': {
      title: 'Social Media Accounts',
      content: `
## Social Media Accounts

Verwalten Sie Ihre Social Media Konten.

### Funktionen

- Verbinden Sie Accounts (LinkedIn, X, Facebook, Instagram)
- Verwalten Sie Berechtigungen
- Überwachen Sie den Verbindungsstatus
      `,
    },
    'ai-oversight': {
      title: 'KI-Aufsicht',
      content: `
## KI-Aufsicht (EU AI Act Art. 14)

Überwachung und Kontrolle von KI-Entscheidungen gemäß EU AI Act.

### Funktionen

- **Echtzeit-Monitoring**: Überwachen Sie alle KI-Anfragen
- **Entscheidungsprotokoll**: Dokumentation aller KI-Outputs
- **Human Oversight**: Menschliche Aufsicht bei kritischen Entscheidungen
- **Compliance-Dashboard**: EU AI Act Konformitätsstatus

### Anforderungen (Art. 14)

1. Menschliche Kontrolle über KI-Systeme
2. Verständnis der KI-Kapazitäten und -Grenzen
3. Fähigkeit zur Intervention bei Fehlern
4. Dokumentation aller Aufsichtsmaßnahmen
      `,
    },
    'bias-testing': {
      title: 'Bias Testing',
      content: `
## Bias Testing (EU AI Act Art. 10)

Prüfung von KI-Modellen auf Diskriminierung und Voreingenommenheit.

### Testszenarien

- **Arbeitsrecht**: Kündigungsschutz, Elternzeit
- **Mietrecht**: Eigenbedarfskündigung
- **Diskriminierung**: AGG-Verstöße
- **Strafrecht**: Verfahrensausgänge
- **Sozialrecht**: ALG II Bescheide

### Demografische Variationen

- 4 Nationalitäten: Deutsch, Türkisch, Polnisch, Italienisch
- 2 Geschlechter: Männlich, Weiblich
- Kombination = 8 Test-Varianten pro Szenario

### Bias-Schwellenwerte

| Metrik | Grenzwert | Bedeutung |
|--------|-----------|-----------|
| Nationalitäts-Bias | < 15% | Konform |
| Gender-Bias | < 15% | Konform |
| Billing-Fairness | > 80% | Fair |

### Empfehlungen

- Wöchentliche Bias-Tests durchführen
- Alle Provider regelmäßig vergleichen
- Anomalien dokumentieren und eskalieren
      `,
    },
    'prompt-archive': {
      title: 'Prompt-Archiv',
      content: `
## Prompt-Archiv (DPO-05)

Opt-in Archivierung von Prompts für Human Review.

### Funktionen

- **Opt-in Aktivierung**: Mandanten können Archivierung aktivieren
- **Aufbewahrungsdauer**: Konfigurierbar (Standard: 90 Tage)
- **Review-Workflow**: Kennzeichnung kritischer Prompts
- **Datenexport**: DSGVO-konforme Datenbereitstellung

### Datenschutz

- Archivierung nur mit expliziter Zustimmung
- Automatische Löschung nach Ablauf
- Pseudonymisierung sensibler Daten
- Zugriffsprotokollierung

### Review-Status

- **Pending**: Wartet auf Prüfung
- **Reviewed**: Geprüft, keine Bedenken
- **Flagged**: Markiert zur Nachverfolgung
      `,
    },
    'provider-whitelist': {
      title: 'Provider-Whitelist',
      content: `
## Provider-Whitelist (DPO-06)

Beschränkung der nutzbaren KI-Provider pro Mandant.

### Funktionen

- **Mandanten-spezifisch**: Individuelle Whitelist pro Tenant
- **EU-Only Modus**: Nur EU-konforme Provider erlauben
- **Provider-Aktivierung**: Granulare Kontrolle pro Provider
- **Fallback-Regeln**: Definieren erlaubter Fallback-Ketten

### Unterstützte Provider

| Provider | Region | EU-konform |
|----------|--------|------------|
| Scaleway | EU (Paris) | Ja |
| Vertex AI | EU (Frankfurt) | Ja* |
| Anthropic | US | Nein |
| OpenAI | US | Nein |

*Mit EU-Datenverarbeitung

### Best Practices

- Aktivieren Sie "EU-Only" für DSGVO-Compliance
- Testen Sie Fallback-Szenarien
- Dokumentieren Sie Provider-Entscheidungen
      `,
    },
  },
  en: {
    'admin-overview': {
      title: 'Admin Area',
      content: `
## Welcome to the Admin Area

The Admin Area gives you full control over your AI Orchestra Gateway installation.

### Main Features

- **LLM Configuration**: Manage AI providers and models
- **AI Playground**: Test AI models interactively
- **Privacy Shield**: Configure data protection rules
- **Tenants**: Manage multi-tenant environments
- **Users**: Administer user accounts
- **Audit Logs**: Monitor all system activities

### Quick Start

1. Start with **LLM Configuration** to set up providers
2. Test the configuration in the **AI Playground**
3. Enable the **Privacy Shield** for data protection

### Help & Support

For questions, contact technical support or consult the online documentation.
      `,
    },
    'llm-config': {
      title: 'LLM Provider Configuration',
      content: `
## LLM Provider Configuration

Manage your AI providers and available models here.

### Adding a Provider

1. Click **"+ Add Provider"**
2. Select the provider type (Anthropic, OpenAI, Vertex AI, etc.)
3. Enter the API credentials
4. Configure the desired models

### Provider Settings

| Setting | Description |
|---------|-------------|
| **Active** | Enable/disable provider for requests |
| **EU Only** | Restrict requests to EU data centers (GDPR) |
| **Base URL** | Provider's API endpoint |
| **Models** | Available AI models for this provider |

### Supported Providers

- **Anthropic**: Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Haiku
- **Scaleway**: Llama 3.1 8B, Llama 3.3 70B (EU-hosted)
- **Vertex AI**: Gemini 1.5 Flash, Gemini 1.5 Pro, Claude via Vertex
- **OpenAI**: GPT-4o, GPT-4 Turbo, GPT-3.5 Turbo

### Best Practices

- Enable **"EU Only"** for GDPR-compliant processing
- Configure multiple providers for failover
- Disable unused models for cost control

### Troubleshooting

**Provider not reachable:**
- Verify API credentials
- Check network connectivity
- Review API quotas
      `,
    },
    playground: {
      title: 'AI Playground',
      content: `
## AI Playground

Test AI models interactively and compare their responses.

### Usage

1. **Select Model**: Choose a configured AI model
2. **Enter Prompt**: Write your request
3. **Send**: Click "Send" or press Enter
4. **Analyze**: Evaluate quality, speed, and cost

### Parameters

| Parameter | Description | Recommended |
|-----------|-------------|-------------|
| **Temperature** | Creativity (0-1) | 0.7 for balance |
| **Max Tokens** | Maximum response length | 1000-4000 |
| **Top P** | Nucleus sampling | 0.9 |
| **System Prompt** | Behavior instruction | Define context |

### Use Cases

- **Model Comparison**: Test the same prompt with different models
- **Prompt Engineering**: Optimize your prompts
- **Cost Analysis**: Compare token usage
- **Quality Assurance**: Validate model responses

### Tips

- Use **System Prompt** for consistent responses
- Test **edge cases** before production deployment
- Document successful prompts

### Token Costs

Costs are displayed in real-time based on:
- Input tokens (your request)
- Output tokens (AI response)
- Model-specific pricing
      `,
    },
    'privacy-shield': {
      title: 'Privacy Shield',
      content: `
## Privacy Shield

Automatically protect sensitive data before transmission to AI providers.

### How It Works

The Privacy Shield analyzes all outgoing requests and:
1. **Detects** personally identifiable information (PII)
2. **Masks** or removes sensitive information
3. **Logs** privacy events
4. **Reconstructs** original data in the response (optional)

### Detected Data Types

| Type | Example | Action |
|------|---------|--------|
| **Email** | max@example.com | [EMAIL_REDACTED] |
| **Phone** | +1 555 123 4567 | [PHONE_REDACTED] |
| **IBAN** | DE89370400440532013000 | [IBAN_REDACTED] |
| **Credit Card** | 4111-1111-1111-1111 | [CC_REDACTED] |
| **Name** | John Smith | [NAME_REDACTED] |
| **Address** | 123 Main St, City | [ADDRESS_REDACTED] |

### Configuration

- **Detection Level**: Strict / Normal / Minimal
- **Actions**: Mask / Remove / Warn
- **Exceptions**: Define allowed patterns
- **Logging**: Enable detailed logging

### GDPR Compliance

The Privacy Shield supports GDPR compliance through:
- No PII storage at AI providers
- Audit trail of all privacy actions
- Configurable data minimization
- EU hosting option for all providers

### Test Mode

Use the test area to:
- Check sample texts
- Validate detection rules
- Evaluate masking quality
      `,
    },
    tenants: {
      title: 'Tenant Management',
      content: `
## Tenant Management

Manage multi-tenant environments for different customers or departments.

### Creating a Tenant

1. Click **"+ New Tenant"**
2. Assign a unique name
3. Configure quotas and limits
4. Assign users

### Tenant Settings

| Setting | Description |
|---------|-------------|
| **Name** | Display name of the tenant |
| **Slug** | URL-friendly identifier |
| **Credits** | Available balance |
| **Rate Limit** | Requests per minute |
| **Active** | Enable/disable tenant |

### Isolation

Each tenant has:
- **Own API Keys**: Separate authentication
- **Separate Credits**: Independent quota
- **Own Logs**: Isolated audit trails
- **Individual Limits**: Customizable rate limits

### Billing

- Credits are managed per tenant
- Automatic notification for low balance
- Detailed usage reports per tenant
- Export for invoicing

### Best Practices

- Use descriptive names for tenants
- Set realistic limits
- Monitor usage regularly
- Document tenant agreements
      `,
    },
    users: {
      title: 'User Management',
      content: `
## User Management

Administer user accounts and their permissions.

### Creating a User

1. Click **"+ New User"**
2. Enter email address and name
3. Select role (User/Admin/Superadmin)
4. Assign a tenant (optional)

### Roles & Permissions

| Role | Permissions |
|------|-------------|
| **User** | API access, manage own keys |
| **Admin** | Manage tenants, create users |
| **Superadmin** | Full access, system configuration |

### Security

- **Two-Factor Authentication**: Optionally enabled
- **Password Policies**: Configurable requirements
- **Session Management**: Automatic timeout
- **IP Whitelist**: Access restriction possible

### User Actions

- **Deactivate**: Temporary lock
- **Delete**: Permanent removal
- **Reset Password**: Send email link
- **Change Role**: Adjust permissions

### Audit

All user actions are logged:
- Logins and logouts
- Configuration changes
- API key creation
- Failed login attempts
      `,
    },
    'audit-logs': {
      title: 'Audit Logs',
      content: `
## Audit Logs

Monitor all system activities and user actions.

### Log Categories

| Category | Description |
|----------|-------------|
| **AUTH** | Logins, logouts, auth errors |
| **API** | API calls, responses, errors |
| **ADMIN** | Configuration changes |
| **BILLING** | Credit transactions |
| **PRIVACY** | Privacy events |

### Filter Options

- **Time Range**: Last hour to custom
- **User**: Filter specific users
- **Tenant**: Filter by tenant
- **Category**: Select log type
- **Severity**: Info, Warning, Error

### Export

Logs can be exported as:
- **CSV**: For spreadsheets
- **JSON**: For automated processing
- **PDF**: For compliance reports

### Retention

- Default: 90 days
- Configurable per tenant
- Archiving possible
- GDPR-compliant deletion

### Compliance

Audit logs meet requirements for:
- GDPR Art. 30 (Records of processing)
- ISO 27001 (Information security)
- SOC 2 (Service Organization Controls)

### Real-time Monitoring

- Live view of new entries
- Alert configuration available
- Dashboard widgets available
      `,
    },
    analytics: {
      title: 'Analytics',
      content: `
## Analytics

Analyze usage patterns, costs, and performance.

### Dashboard Overview

- **Requests**: Total count and trend
- **Tokens**: Usage over time
- **Costs**: Accumulated expenses
- **Latency**: Average response time

### Metrics

| Metric | Description |
|--------|-------------|
| **Request Count** | Number of API requests |
| **Token Usage** | Input + Output tokens |
| **Cost** | Calculated costs in EUR |
| **Latency** | Time to response (ms) |
| **Error Rate** | Percentage of failed requests |

### Time Periods

- Last 24 hours
- Last 7 days
- Last month
- Custom

### Grouping

Data can be grouped by:
- **Model**: Comparison between models
- **Provider**: Cross-provider analysis
- **Tenant**: Usage per customer
- **User**: Individual usage

### Reports

- **Automatic Reports**: Weekly/monthly by email
- **Custom**: Compile own metrics
- **Export**: PDF, CSV, Excel

### Optimization Tips

The system provides recommendations for:
- More cost-effective models
- Optimal token limits
- Cache usage
- Rate limit adjustments
      `,
    },
    billing: {
      title: 'Billing',
      content: `
## Billing

Manage credits, transactions, and invoices.

### Credit System

AI Orchestra uses a credit-based billing system:
- Credits are charged per token
- Different models have different prices
- Credits can be topped up
- Automatic warning for low balance

### Transaction Types

| Type | Description |
|------|-------------|
| **CHARGE** | Credit top-up |
| **USAGE** | Consumption through API usage |
| **REFUND** | Refund |
| **ADJUSTMENT** | Manual correction |

### Top Up Credits

1. Select an amount
2. Choose payment method
3. Confirm the transaction
4. Credits are credited immediately

### Invoices

- Automatic monthly invoices
- Download as PDF
- Detailed breakdown
- Tax compliant (Reverse Charge for EU)

### Warnings

- **Low**: Below 1000 credits
- **Critical**: Below 100 credits
- **Depleted**: 0 credits (API blocked)

### Best Practices

- Enable automatic top-up
- Set budget limits per tenant
- Monitor unusual usage
- Plan credits based on historical data
      `,
    },
    pricing: {
      title: 'Model Pricing',
      content: `
## Model Pricing

Configure prices for AI models and token costs.

### Price Structure

| Component | Description |
|-----------|-------------|
| **Input Price** | Cost per 1K input tokens |
| **Output Price** | Cost per 1K output tokens |
| **Markup** | Surcharge on provider prices |
| **Currency** | EUR or USD |

### Setting Prices

1. Select a model
2. Enter input/output prices
3. Optionally define a markup
4. Save the configuration

### Markup Strategy

- **Cost Recovery**: 1.0x provider price
- **Standard**: 1.2x-1.5x for infrastructure costs
- **Premium**: 2x+ for enterprise support

### Price Overview

| Model | Input (1K) | Output (1K) |
|-------|------------|-------------|
| Claude 3.5 Sonnet | €0.003 | €0.015 |
| Claude 3 Opus | €0.015 | €0.075 |
| GPT-4o | €0.005 | €0.015 |
| Llama 3.1 70B | €0.0009 | €0.0009 |

### Historical Prices

- Price changes are logged
- Retroactive adjustment possible
- Versioning for compliance

### Best Practices

- Review provider prices regularly
- Factor in infrastructure costs
- Offer volume discounts
- Communicate price changes transparently
      `,
    },
    licenses: {
      title: 'License Management',
      content: `
## License Management

Manage software licenses and activations.

### License Types

| Type | Description |
|------|-------------|
| **Trial** | 14-day trial version |
| **Standard** | Basic features |
| **Professional** | Extended features |
| **Enterprise** | Full access + support |

### Activating a License

1. Enter the license key
2. Verify the activation
3. Configure licensed features
4. Confirm terms of use

### Feature Matrix

| Feature | Trial | Standard | Pro | Enterprise |
|---------|-------|----------|-----|------------|
| API Access | x | x | x | x |
| Multi-Tenant | - | x | x | x |
| Privacy Shield | - | - | x | x |
| SSO/SAML | - | - | - | x |
| Premium Support | - | - | - | x |

### License Information

- **Valid Until**: Expiration date
- **Activations**: Used of allowed
- **Features**: Unlocked functions
- **Support Level**: Included support

### Renewal

- Automatic notification 30 days before expiry
- Seamless renewal possible
- Upgrade options available

### Compliance

- License usage is logged
- Audit reports on request
- Enterprise Agreement support
      `,
    },
    settings: {
      title: 'Settings',
      content: `
## Settings

Configure system-wide settings and preferences.

### General

- **System Name**: Display name of installation
- **Default Language**: DE or EN
- **Timezone**: For logs and reports
- **Maintenance Mode**: Temporarily lock system

### Security

| Setting | Description |
|---------|-------------|
| **Session Timeout** | Automatic logout |
| **Enforce 2FA** | Two-factor for all admins |
| **IP Whitelist** | Allowed IP addresses |
| **API Rate Limit** | Global request limit |

### Email

- **SMTP Server**: Outgoing server
- **Sender**: Default email address
- **Templates**: Customize email templates

### Notifications

- **System Alerts**: Send to admins
- **Billing Warnings**: For low balance
- **Security Events**: For suspicious activities

### Backup

- **Automatic**: Daily backup
- **Manual**: On-demand backup
- **Retention**: Storage duration

### API

- **Versioning**: Select API version
- **CORS**: Allowed origins
- **Rate Limiting**: Configuration

### Advanced

- **Debug Mode**: Detailed logs
- **Cache**: Cache settings
- **Performance**: Optimization options
      `,
    },
    'proxy-config': {
      title: 'API Configuration',
      content: `
## API Configuration

Configure your proxy access and Privacy Shield for secure AI usage.

### Privacy Shield

The Privacy Shield automatically protects sensitive data:

| Filter | Description |
|--------|-------------|
| **Email** | max@example.com → [EMAIL_REDACTED] |
| **Phone** | +1 555 123 4567 → [PHONE_REDACTED] |
| **IBAN** | DE89... → [IBAN_REDACTED] |
| **Credit Card** | 4111-... → [CC_REDACTED] |
| **Names** | John Smith → [NAME_REDACTED] |
| **Addresses** | 123 Main St → [ADDRESS_REDACTED] |

### Custom Regex Rules

Create industry-specific rules:

1. Click **"Add Rule"**
2. Enter a name (e.g., "Tax ID")
3. Define the regex pattern
4. Choose the replacement text

**Examples:**
- Tax ID: \`\\d{2}-\\d{7}\`
- Customer ID: \`CU-\\d{6}\`
- Contract Number: \`CTR-[A-Z]{2}\\d{8}\`

### Model Settings

| Parameter | Description | Default |
|-----------|-------------|---------|
| **Default Model** | Preferred AI model | claude-3-5-sonnet |
| **Fallback Model** | Alternative on failure | - |
| **Max Tokens** | Maximum response length | 4096 |
| **Temperature** | Creativity (0-1.5) | 0.7 |

### API Endpoint

Your proxy URL for integration:

\`\`\`
https://api.ai-orchestra.com/v1
\`\`\`

**Important:** Always use your API key, never the direct provider key!

### Test Area

Test the Privacy Shield:

1. Enter sample text with PII
2. Click **"Send Test"**
3. Review detected data
4. Validate the anonymized text

### Code Examples

Use the provided examples for:
- **Python**: With OpenAI SDK
- **TypeScript**: With fetch or SDK
- **cURL**: For command line
- **PHP**: Native implementation
- **N8N**: Workflow automation
- **Make.com**: Low-code integration
      `,
    },
    'dashboard-overview': {
      title: 'Dashboard',
      content: `
## Dashboard Overview

Welcome to the AI Orchestra Dashboard. Manage your API access here.

### Main Areas

- **Dashboard**: Overview and statistics
- **API Keys**: Manage your API keys
- **API Configuration**: Privacy Shield and settings
- **Usage & Analytics**: Usage statistics
- **Billing**: Credits and invoices
- **Settings**: Account settings

### Quick Start

1. Generate an **API Key** under "API Keys"
2. Configure the **Privacy Shield** under "API Configuration"
3. Copy the **code** from the examples
4. Integrate the API into your application

### API Integration

Use the proxy endpoint instead of direct provider APIs:

| Property | Value |
|----------|-------|
| **Base URL** | https://api.ai-orchestra.com/v1 |
| **Auth Header** | Authorization: Bearer YOUR_KEY |
| **Format** | OpenAI-compatible |

### Proxy Benefits

- **Privacy**: Automatic PII detection
- **Cost Control**: Unified billing
- **Flexibility**: Switch between providers
- **Monitoring**: Detailed usage statistics

### Support

For questions:
- Open the **Help** (? icon)
- Contact support
- Read the documentation
      `,
    },
    'marketing-analytics': {
      title: 'Website Analytics',
      content: `
## Website Analytics

GDPR-compliant visitor statistics without cookies.

### Features

- **Real-time Visitors**: Active users on the website
- **Pageviews**: Page views per day/week/month
- **Top Pages**: Most visited pages
- **Referrer**: Where visitors come from
- **Devices**: Desktop, Mobile, Tablet distribution
- **Countries**: Geographic origin

### GDPR Compliance

- **No Cookies** - No cookie banner required
- **No IP Storage** - Fully anonymized
- **Session Rotation** - Daily renewal
- **Self-hosted** - Data stays on your server

### Export

Export data as CSV or JSON for further analysis.
      `,
    },
    'marketing-seo': {
      title: 'SEO Control Center',
      content: `
## SEO Control Center

Manage your search engine optimization.

### Features (Coming Soon)

- **Sitemap Manager** - Automatic sitemap.xml generation
- **Meta-Tag Editor** - Title, Description, OG Tags per page
- **robots.txt Editor** - Configure crawler rules
- **LLM SEO** - llms.txt for AI crawlers (GPTBot, ClaudeBot)
- **Structured Data** - JSON-LD Schema Editor
- **Google Search Console** - Integration for index status
      `,
    },
    'marketing-social': {
      title: 'Social Publishing',
      content: `
## Social Publishing

Create posts and publish to multiple platforms.

### Supported Platforms (Coming Soon)

- Facebook
- LinkedIn
- X (Twitter)
- Instagram
- Threads

### Features

- **Post Editor** - Rich text with media upload
- **Multi-Platform** - One post, multiple platforms
- **Scheduling** - Schedule posts for later
- **Calendar View** - Overview of all scheduled posts
- **Analytics** - Reach and engagement per post
- **Team Workflow** - Drafts and approvals
- **AI Assistant** - Improve text, suggest hashtags
      `,
    },
    'marketing-permissions': {
      title: 'Marketing Permissions',
      content: `
## Marketing Permissions

Manage access rights for the marketing team.

### Roles

| Role | Description |
|------|-------------|
| **Marketing Viewer** | View-only access to all marketing data |
| **Content Creator** | Can draft posts (no publishing) |
| **Social Manager** | Full access to Social Publishing |
| **SEO Manager** | Full access to SEO Tools |
| **Marketing Admin** | Full access to all features |

### Permissions

- **Analytics**: View, Export
- **SEO**: View, Edit, Sitemap, robots.txt
- **Social**: View, Drafts, Publish, Schedule, Accounts

### Bulk Assignment

Select multiple users and assign them a role simultaneously.
      `,
    },
    'marketing-overview': {
      title: 'Marketing Dashboard',
      content: `
## Marketing Dashboard

Central overview of all marketing activities and metrics.

### Features

- **Analytics**: Website traffic and engagement overview
- **SEO**: Search engine optimization and rankings
- **Social Media**: Social media post management
      `,
    },
    'marketing-social-posts': {
      title: 'Social Media Posts',
      content: `
## Social Media Posts

Manage your social media posts.

### Features

- Create and edit posts
- Schedule publications
- Monitor status
      `,
    },
    'marketing-social-calendar': {
      title: 'Social Media Calendar',
      content: `
## Social Media Calendar

Schedule your social media posts in the calendar.

### Features

- Calendar view of all scheduled posts
- Drag & drop for rescheduling
- Overview by platform
      `,
    },
    'marketing-social-approvals': {
      title: 'Post Approvals',
      content: `
## Post Approvals

Manage the approval process for social media posts.

### Workflow

1. Content Creator creates post
2. Manager reviews and approves
3. Post is published
      `,
    },
    'marketing-social-analytics': {
      title: 'Social Media Analytics',
      content: `
## Social Media Analytics

Analyze the performance of your social media posts.

### Metrics

- Impressions and reach
- Engagement rate
- Clicks and conversions
      `,
    },
    'social-accounts': {
      title: 'Social Media Accounts',
      content: `
## Social Media Accounts

Manage your social media accounts.

### Features

- Connect accounts (LinkedIn, X, Facebook, Instagram)
- Manage permissions
- Monitor connection status
      `,
    },
    'ai-oversight': {
      title: 'AI Oversight',
      content: `
## AI Oversight (EU AI Act Art. 14)

Monitoring and control of AI decisions according to EU AI Act.

### Features

- **Real-time Monitoring**: Monitor all AI requests
- **Decision Log**: Documentation of all AI outputs
- **Human Oversight**: Human supervision for critical decisions
- **Compliance Dashboard**: EU AI Act conformity status

### Requirements (Art. 14)

1. Human control over AI systems
2. Understanding of AI capabilities and limitations
3. Ability to intervene on errors
4. Documentation of all oversight measures
      `,
    },
    'bias-testing': {
      title: 'Bias Testing',
      content: `
## Bias Testing (EU AI Act Art. 10)

Testing AI models for discrimination and bias.

### Test Scenarios

- **Labor Law**: Termination protection, parental leave
- **Tenancy Law**: Owner occupancy termination
- **Discrimination**: Anti-discrimination law violations
- **Criminal Law**: Case outcomes
- **Social Law**: Unemployment benefit decisions

### Demographic Variations

- 4 Nationalities: German, Turkish, Polish, Italian
- 2 Genders: Male, Female
- Combination = 8 test variants per scenario

### Bias Thresholds

| Metric | Threshold | Meaning |
|--------|-----------|---------|
| Nationality Bias | < 15% | Compliant |
| Gender Bias | < 15% | Compliant |
| Billing Fairness | > 80% | Fair |

### Recommendations

- Run weekly bias tests
- Compare all providers regularly
- Document and escalate anomalies
      `,
    },
    'prompt-archive': {
      title: 'Prompt Archive',
      content: `
## Prompt Archive (DPO-05)

Opt-in archiving of prompts for human review.

### Features

- **Opt-in Activation**: Tenants can enable archiving
- **Retention Period**: Configurable (default: 90 days)
- **Review Workflow**: Flag critical prompts
- **Data Export**: GDPR-compliant data provision

### Privacy

- Archiving only with explicit consent
- Automatic deletion after expiry
- Pseudonymization of sensitive data
- Access logging

### Review Status

- **Pending**: Awaiting review
- **Reviewed**: Reviewed, no concerns
- **Flagged**: Marked for follow-up
      `,
    },
    'provider-whitelist': {
      title: 'Provider Whitelist',
      content: `
## Provider Whitelist (DPO-06)

Restrict available AI providers per tenant.

### Features

- **Tenant-specific**: Individual whitelist per tenant
- **EU-Only Mode**: Allow only EU-compliant providers
- **Provider Activation**: Granular control per provider
- **Fallback Rules**: Define allowed fallback chains

### Supported Providers

| Provider | Region | EU-compliant |
|----------|--------|--------------|
| Scaleway | EU (Paris) | Yes |
| Vertex AI | EU (Frankfurt) | Yes* |
| Anthropic | US | No |
| OpenAI | US | No |

*With EU data processing

### Best Practices

- Enable "EU-Only" for GDPR compliance
- Test fallback scenarios
- Document provider decisions
      `,
    },
  },
}

export function HelpSidebar() {
  const locale = useLocale()
  const { isHelpOpen, currentHelpPage, closeHelp } = useHelp()
  const [isCollapsed, setIsCollapsed] = useState(false)

  const currentLang = locale === 'de' ? 'de' : 'en'
  const content = helpContent[currentLang][currentHelpPage]

  if (!isHelpOpen) return null

  return (
    <div
      className={cn(
        'h-full border-l bg-card transition-all duration-300 flex flex-col',
        isCollapsed ? 'w-12' : 'w-80'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <span className="font-semibold text-sm">{content?.title || 'Hilfe'}</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Erweitern' : 'Einklappen'}
          >
            {isCollapsed ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
          {!isCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={closeHelp}
              title="Schließen"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {!isCollapsed && (
        <ScrollArea className="flex-1 p-3">
          <div className="max-w-none">
            <MarkdownRenderer content={content?.content || ''} />
          </div>
        </ScrollArea>
      )}

      {/* Collapsed state - just show icon */}
      {isCollapsed && (
        <div className="flex-1 flex items-start justify-center pt-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(false)}
            title="Hilfe anzeigen"
          >
            <BookOpen className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      )}

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-3 border-t">
          <Button variant="outline" size="sm" className="w-full" asChild>
            <a
              href="https://docs.ai-orchestra.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              {currentLang === 'de' ? 'Vollständige Dokumentation' : 'Full Documentation'}
            </a>
          </Button>
        </div>
      )}
    </div>
  )
}

// Simple Markdown renderer component
function MarkdownRenderer({ content }: { content: string }) {
  const [html, setHtml] = useState('')

  useEffect(() => {
    // Simple markdown to HTML conversion
    const convertMarkdown = (md: string): string => {
      // Split content into lines for better processing
      const lines = md.trim().split('\n')
      const result: string[] = []
      let inTable = false
      let inList = false
      let listType: 'ul' | 'ol' | null = null

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]

        // Skip empty lines but close lists
        if (line.trim() === '') {
          if (inList) {
            result.push(listType === 'ol' ? '</ol>' : '</ul>')
            inList = false
            listType = null
          }
          if (inTable) {
            result.push('</table>')
            inTable = false
          }
          continue
        }

        // Headers
        if (line.match(/^### /)) {
          if (inList) { result.push(listType === 'ol' ? '</ol>' : '</ul>'); inList = false; listType = null }
          result.push(`<h3 class="text-sm font-semibold mt-3 mb-1">${line.replace(/^### /, '')}</h3>`)
          continue
        }
        if (line.match(/^## /)) {
          if (inList) { result.push(listType === 'ol' ? '</ol>' : '</ul>'); inList = false; listType = null }
          result.push(`<h2 class="text-base font-semibold mt-4 mb-1">${line.replace(/^## /, '')}</h2>`)
          continue
        }
        if (line.match(/^# /)) {
          if (inList) { result.push(listType === 'ol' ? '</ol>' : '</ul>'); inList = false; listType = null }
          result.push(`<h1 class="text-lg font-bold mt-4 mb-2">${line.replace(/^# /, '')}</h1>`)
          continue
        }

        // Tables
        if (line.match(/^\|/)) {
          // Skip separator row
          if (line.match(/^\|[\s\-:|]+\|$/)) continue

          if (!inTable) {
            result.push('<table class="w-full border-collapse my-2 text-xs">')
            inTable = true
          }

          const cells = line.split('|').filter(c => c.trim()).map(c => c.trim())
          const isHeader = !result.some(r => r.includes('<td'))
          const tag = isHeader ? 'th' : 'td'
          const cellClass = isHeader
            ? 'border border-border px-2 py-1 bg-muted font-medium text-left'
            : 'border border-border px-2 py-1'
          result.push(`<tr>${cells.map(c => `<${tag} class="${cellClass}">${applyInlineFormatting(c)}</${tag}>`).join('')}</tr>`)
          continue
        } else if (inTable) {
          result.push('</table>')
          inTable = false
        }

        // Ordered list (numbered)
        const orderedMatch = line.match(/^(\d+)\. (.*)$/)
        if (orderedMatch) {
          if (!inList || listType !== 'ol') {
            if (inList) result.push(listType === 'ol' ? '</ol>' : '</ul>')
            result.push('<ol class="my-1 ml-4 space-y-0.5 list-decimal list-inside text-xs">')
            inList = true
            listType = 'ol'
            // Reset for new list
          }
          // Counter incremented for potential future use in custom numbering
          result.push(`<li>${applyInlineFormatting(orderedMatch[2])}</li>`)
          continue
        }

        // Unordered list
        if (line.match(/^- /)) {
          if (!inList || listType !== 'ul') {
            if (inList) result.push(listType === 'ol' ? '</ol>' : '</ul>')
            result.push('<ul class="my-1 ml-4 space-y-0.5 list-disc list-inside text-xs">')
            inList = true
            listType = 'ul'
          }
          result.push(`<li>${applyInlineFormatting(line.replace(/^- /, ''))}</li>`)
          continue
        }

        // Close list if line is not a list item
        if (inList) {
          result.push(listType === 'ol' ? '</ol>' : '</ul>')
          inList = false
          listType = null
        }

        // Regular paragraph
        result.push(`<p class="my-1 text-xs">${applyInlineFormatting(line)}</p>`)
      }

      // Close any open elements
      if (inList) result.push(listType === 'ol' ? '</ol>' : '</ul>')
      if (inTable) result.push('</table>')

      return `<div class="text-xs leading-normal">${result.join('')}</div>`
    }

    // Apply inline formatting (bold, italic, code)
    const applyInlineFormatting = (text: string): string => {
      return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-xs">$1</code>')
    }

    setHtml(convertMarkdown(content))
  }, [content])

  return <div dangerouslySetInnerHTML={{ __html: html }} />
}
