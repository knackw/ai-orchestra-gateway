'use client'

import { Info, HelpCircle, Shield, ShieldAlert, Key, Link2, MessageSquareWarning, Sparkles } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'

// Help content for each guardrail category
export const GUARDRAIL_HELP = {
  injectionProtection: {
    title: 'Injection Protection',
    icon: ShieldAlert,
    shortDescription: 'Schutz vor Jailbreak und Prompt Injection Angriffen',
    fullDescription: `
**Injection Protection** schuetzt Ihre AI-Anwendung vor manipulativen Eingaben, die versuchen,
die Sicherheitsrichtlinien zu umgehen.

### Jailbreak Detection
Erkennt Versuche, die AI in einen "uneingeschraenkten" Modus zu versetzen. Haeufige Angriffsmuster:
- "DAN" (Do Anything Now) Prompts
- "Ignore previous instructions" Angriffe
- Rollenspiel-Manipulationen

### Prompt Injection
Erkennt technische Injection-Versuche durch:
- Spezielle Model-Tokens (</s>, [INST], etc.)
- Base64-kodierte Anweisungen
- System-Prompt-Extraktion

### Empfohlene Einstellungen
- **Produktiv:** Threshold 0.6, Action: Block
- **Entwicklung:** Threshold 0.8, Action: Warn
    `,
  },
  secretDetection: {
    title: 'Secret Detection',
    icon: Key,
    shortDescription: 'Erkennt und maskiert API-Keys, Passwoerter und andere Geheimnisse',
    fullDescription: `
**Secret Detection** verhindert das versehentliche Preisgeben von sensiblen Zugangsdaten.

### Erkannte Geheimnisse
- **API Keys:** OpenAI, Anthropic, AWS, Stripe, GitHub
- **Tokens:** JWT, Bearer Tokens
- **Credentials:** Passwoerter, Connection Strings
- **Zertifikate:** Private Keys

### Permissiveness-Level
- **Streng:** Alle Detektoren aktiv, niedrige Toleranz
- **Ausgeglichen:** Standard-Einstellung fuer die meisten Faelle
- **Permissiv:** Nur kritische Secrets, ideal fuer Entwickler-Tools

### Empfohlene Einstellungen
- **Produktiv:** Streng, Action: Sanitize mit "[SECRET]" Ersetzung
- **Entwicklung:** Ausgeglichen, Action: Warn
    `,
  },
  contentModeration: {
    title: 'Content Moderation',
    icon: MessageSquareWarning,
    shortDescription: 'Filtert unangemessene Inhalte und erzwingt thematische Grenzen',
    fullDescription: `
**Content Moderation** stellt sicher, dass Ihre AI-Anwendung nur fuer die vorgesehenen Zwecke genutzt wird.

### Keyword Filter
Blockiert spezifische Woerter oder Phrasen. Ideal fuer:
- Firmen-spezifische verbotene Begriffe
- Wettbewerber-Erwaehnung
- Unangemessene Sprache

### NSFW Detection
LLM-basierte Erkennung von nicht jugendfreien Inhalten:
- Explizite Inhalte
- Gewaltverherrlichung
- Diskriminierende Sprache

### Topical Alignment
Stellt sicher, dass Anfragen zum vorgesehenen Anwendungsfall passen:
- Kundensupport: Nur Support-relevante Fragen
- Technische Assistenz: Nur technische Themen
- HR-Bot: Nur HR-relevante Anfragen

### Empfohlene Einstellungen
- **Kundensupport:** Thematische Ausrichtung + Keywords aktiv
- **Allgemein:** NSFW Detection + grundlegende Keywords
    `,
  },
  urlManagement: {
    title: 'URL Management',
    icon: Link2,
    shortDescription: 'Kontrolliert URLs und verhindert Phishing-Links',
    fullDescription: `
**URL Management** schuetzt vor schaedlichen Links und Datenlecks durch URLs.

### URL-Modi
- **Alle erlauben:** Standard, nur Blocklist aktiv
- **Allowlist:** Nur bestimmte Domains erlaubt
- **Blocklist:** Bestimmte Domains blockiert

### Sicherheitsfunktionen
- **Credentials blockieren:** URLs mit user:pass@host werden erkannt
- **Phishing-Check:** Erkennt Typosquatting (g00gle, paypa1)
- **IP-URLs blockieren:** Direkte IP-Adressen in URLs

### Erlaubte Schemas
Kontrollieren Sie, welche URL-Typen erlaubt sind:
- https:// (empfohlen als einziges)
- http:// (nur in speziellen Faellen)
- mailto:, tel:// (fuer Kontakt-Links)

### Empfohlene Einstellungen
- **Produktiv:** Nur HTTPS, Phishing-Check aktiv, Credentials blockieren
- **Intern:** Allowlist mit internen Domains
    `,
  },
  customGuardrails: {
    title: 'Custom Guardrails',
    icon: Sparkles,
    shortDescription: 'Erstellen Sie eigene LLM-basierte Sicherheitsregeln',
    fullDescription: `
**Custom Guardrails** ermoeglichen massgeschneiderte Sicherheitspruefungen fuer Ihre spezifischen Anforderungen.

### Funktionsweise
1. Sie definieren einen LLM-Prompt, der die Eingabe analysiert
2. Das LLM gibt einen Score von 0-1 zurueck
3. Bei Ueberschreitung des Thresholds wird die konfigurierte Aktion ausgefuehrt

### Beispiel-Anwendungen
- **Vertraulichkeits-Check:** Erkennt firmeninterne Informationen
- **Medizinische Beratung:** Blockiert medizinische Diagnose-Anfragen
- **Rechtsberatung:** Warnt bei rechtlichen Fragestellungen
- **Compliance:** Prueft auf Branchenspezifische Vorgaben

### Prompt-Tipps
- Sei spezifisch, was erkannt werden soll
- Gib konkrete Beispiele im Prompt
- Definiere klar, was Score 0 vs. Score 1 bedeutet
- Teste mit verschiedenen Eingaben

### Empfohlene Einstellungen
- **Threshold:** 0.6-0.7 fuer ausgewogene Erkennung
- **Action:** Warn fuer Review, Block fuer kritische Faelle
    `,
  },
}

interface HelpTooltipProps {
  topic: keyof typeof GUARDRAIL_HELP
}

export function HelpTooltip({ topic }: HelpTooltipProps) {
  const help = GUARDRAIL_HELP[topic]

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button className="p-0.5 hover:bg-muted rounded">
          <Info className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">
        <p className="text-sm">{help.shortDescription}</p>
      </TooltipContent>
    </Tooltip>
  )
}

interface HelpDialogProps {
  topic: keyof typeof GUARDRAIL_HELP
  trigger?: React.ReactNode
}

export function HelpDialog({ topic, trigger }: HelpDialogProps) {
  const help = GUARDRAIL_HELP[topic]
  const Icon = help.icon

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm" className="h-7 px-2">
            <HelpCircle className="h-3.5 w-3.5 mr-1" />
            Hilfe
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon className="h-5 w-5 text-primary" />
            {help.title}
          </DialogTitle>
          <DialogDescription>{help.shortDescription}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[50vh] pr-4">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {help.fullDescription.split('\n').map((line, i) => {
              if (line.startsWith('###')) {
                return (
                  <h3 key={i} className="text-base font-semibold mt-4 mb-2">
                    {line.replace('### ', '')}
                  </h3>
                )
              }
              if (line.startsWith('**') && line.endsWith('**')) {
                return (
                  <h2 key={i} className="text-lg font-bold mt-4 mb-2">
                    {line.replace(/\*\*/g, '')}
                  </h2>
                )
              }
              if (line.startsWith('- **')) {
                const [label, ...rest] = line.replace('- **', '').split(':**')
                return (
                  <div key={i} className="flex gap-2 ml-4 mb-1">
                    <span className="font-medium">{label}:</span>
                    <span className="text-muted-foreground">{rest.join(':')}</span>
                  </div>
                )
              }
              if (line.startsWith('- ')) {
                return (
                  <div key={i} className="flex gap-2 ml-4 mb-1">
                    <span className="text-muted-foreground">-</span>
                    <span>{line.replace('- ', '')}</span>
                  </div>
                )
              }
              if (line.trim() === '') {
                return <div key={i} className="h-2" />
              }
              return (
                <p key={i} className="mb-2 text-sm">
                  {line}
                </p>
              )
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export function SecurityOverviewHelp() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <HelpCircle className="h-4 w-4 mr-2" />
          Hilfe zu Security Guardrails
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Security Guardrails - Uebersicht
          </DialogTitle>
          <DialogDescription>
            Schuetzen Sie Ihre AI-Anwendung vor Missbrauch und Datenlecks
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Overview */}
            <div className="p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold mb-2">Was sind Security Guardrails?</h3>
              <p className="text-sm text-muted-foreground">
                Security Guardrails sind Sicherheitsmechanismen, die zwischen dem Benutzer und der AI
                stehen. Sie analysieren jede Anfrage auf potenzielle Risiken und koennen schaedliche
                Inhalte blockieren, bereinigen oder protokollieren.
              </p>
            </div>

            {/* Categories */}
            <div className="grid gap-4 sm:grid-cols-2">
              {Object.entries(GUARDRAIL_HELP).map(([key, help]) => {
                const Icon = help.icon
                return (
                  <div key={key} className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="h-5 w-5 text-primary" />
                      <h4 className="font-medium">{help.title}</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {help.shortDescription}
                    </p>
                    <HelpDialog
                      topic={key as keyof typeof GUARDRAIL_HELP}
                      trigger={
                        <Button variant="ghost" size="sm" className="h-7">
                          Mehr erfahren
                        </Button>
                      }
                    />
                  </div>
                )
              })}
            </div>

            {/* Quick Start */}
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <h3 className="font-semibold mb-2">Schnellstart</h3>
              <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                <li>Waehlen Sie ein <strong>Preset</strong> als Ausgangspunkt (z.B. &quot;GDPR-Konform&quot;)</li>
                <li>Aktivieren Sie die fuer Ihren Anwendungsfall relevanten Guardrails</li>
                <li>Passen Sie die <strong>Thresholds</strong> an (niedriger = strenger)</li>
                <li>Testen Sie mit dem <strong>Test-Panel</strong> verschiedene Eingaben</li>
                <li>Speichern Sie die Konfiguration</li>
              </ol>
            </div>

            {/* Best Practices */}
            <div>
              <h3 className="font-semibold mb-3">Best Practices</h3>
              <div className="space-y-2 text-sm">
                <div className="flex gap-2">
                  <span className="text-green-500">+</span>
                  <span>Starten Sie mit einem strengeren Setup und lockern Sie bei Bedarf</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-green-500">+</span>
                  <span>Testen Sie regelmaessig mit realen Angriffs-Beispielen</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-green-500">+</span>
                  <span>Nutzen Sie &quot;Warn&quot; waehrend der Entwicklung, &quot;Block&quot; in Produktion</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-red-500">-</span>
                  <span>Deaktivieren Sie nie alle Guardrails in einer Produktionsumgebung</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-red-500">-</span>
                  <span>Vertrauen Sie nicht nur auf Keyword-Filter fuer Sicherheit</span>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
