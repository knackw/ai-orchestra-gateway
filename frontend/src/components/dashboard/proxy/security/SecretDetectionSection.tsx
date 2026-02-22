'use client'

import { useState } from 'react'
import { Info, Plus, Trash2, Shield, ShieldCheck, ShieldAlert } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

import type {
  SecretDetectionConfig,
  SecretPermissiveness,
  SecretDetectors,
  GuardrailActionType,
  CustomSecretPattern,
} from '@/lib/guardrails'

interface SecretDetectionSectionProps {
  config: SecretDetectionConfig
  onChange: (config: SecretDetectionConfig) => void
}

const PERMISSIVENESS_OPTIONS: { value: SecretPermissiveness; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: 'strict',
    label: 'Streng',
    description: 'Erkennt auch partielle Matches und kurze Tokens',
    icon: <ShieldAlert className="h-4 w-4 text-red-500" />,
  },
  {
    value: 'balanced',
    label: 'Ausgewogen',
    description: 'Gute Balance zwischen Sicherheit und False Positives',
    icon: <Shield className="h-4 w-4 text-orange-500" />,
  },
  {
    value: 'permissive',
    label: 'Tolerant',
    description: 'Nur eindeutige Secrets werden erkannt',
    icon: <ShieldCheck className="h-4 w-4 text-green-500" />,
  },
]

const DETECTOR_INFO: Record<keyof SecretDetectors, { label: string; description: string; example: string }> = {
  apiKeys: {
    label: 'Generische API Keys',
    description: 'Lange alphanumerische Zeichenketten',
    example: 'api_key=a1b2c3d4e5f6g7h8...',
  },
  awsKeys: {
    label: 'AWS Keys',
    description: 'AWS Access Keys und Secret Keys',
    example: 'AKIAIOSFODNN7EXAMPLE',
  },
  githubTokens: {
    label: 'GitHub Tokens',
    description: 'Personal Access Tokens und App Tokens',
    example: 'ghp_xxxxxxxxxxxx',
  },
  jwtTokens: {
    label: 'JWT Tokens',
    description: 'JSON Web Tokens',
    example: 'eyJhbGciOiJIUzI1NiIs...',
  },
  privateKeys: {
    label: 'Private Keys',
    description: 'RSA, EC, DSA Private Keys',
    example: '-----BEGIN PRIVATE KEY-----',
  },
  passwords: {
    label: 'Passworter',
    description: 'Password-Zuweisungen in Code',
    example: 'password = "secret123"',
  },
  connectionStrings: {
    label: 'Connection Strings',
    description: 'Datenbank-URLs mit Credentials',
    example: 'postgres://user:pass@host',
  },
  openaiKeys: {
    label: 'OpenAI Keys',
    description: 'OpenAI API Keys',
    example: 'sk-...',
  },
  anthropicKeys: {
    label: 'Anthropic Keys',
    description: 'Anthropic API Keys',
    example: 'sk-ant-...',
  },
  stripeKeys: {
    label: 'Stripe Keys',
    description: 'Stripe Live und Test Keys',
    example: 'sk_live_...',
  },
}

const ACTION_OPTIONS: { value: GuardrailActionType; label: string }[] = [
  { value: 'sanitize', label: 'Maskieren ([SECRET_REDACTED])' },
  { value: 'block', label: 'Anfrage blockieren' },
  { value: 'warn', label: 'Nur warnen' },
  { value: 'log', label: 'Nur loggen' },
]

export function SecretDetectionSection({
  config,
  onChange,
}: SecretDetectionSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newPattern, setNewPattern] = useState<Partial<CustomSecretPattern>>({
    name: '',
    pattern: '',
    enabled: true,
  })

  const handleDetectorToggle = (detector: keyof SecretDetectors) => {
    onChange({
      ...config,
      detectors: {
        ...config.detectors,
        [detector]: !config.detectors[detector],
      },
    })
  }

  const handleAddPattern = () => {
    if (!newPattern.name || !newPattern.pattern) return
    try {
      new RegExp(newPattern.pattern) // Validate regex
      const pattern: CustomSecretPattern = {
        id: crypto.randomUUID(),
        name: newPattern.name,
        pattern: newPattern.pattern,
        enabled: newPattern.enabled ?? true,
      }
      onChange({
        ...config,
        customPatterns: [...config.customPatterns, pattern],
      })
      setNewPattern({ name: '', pattern: '', enabled: true })
      setDialogOpen(false)
    } catch {
      // Invalid regex
    }
  }

  const handleRemovePattern = (id: string) => {
    onChange({
      ...config,
      customPatterns: config.customPatterns.filter((p) => p.id !== id),
    })
  }

  const handleTogglePattern = (id: string) => {
    onChange({
      ...config,
      customPatterns: config.customPatterns.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p
      ),
    })
  }

  const activeDetectorCount = Object.values(config.detectors).filter(Boolean).length

  return (
    <div className="space-y-6">
      {/* Permissiveness */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Label>Sensitivitat</Label>
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-3.5 w-3.5 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              Bestimmt, wie aggressiv Secrets erkannt werden.
              Streng = mehr False Positives, Tolerant = konservativere Erkennung.
            </TooltipContent>
          </Tooltip>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {PERMISSIVENESS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...config, permissiveness: opt.value })}
              className={`p-3 border rounded-lg text-left transition-colors ${
                config.permissiveness === opt.value
                  ? 'border-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {opt.icon}
                <span className="font-medium text-sm">{opt.label}</span>
              </div>
              <p className="text-xs text-muted-foreground">{opt.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Detectors */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Erkennungstypen</Label>
          <Badge variant="secondary">{activeDetectorCount} / {Object.keys(config.detectors).length} aktiv</Badge>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(config.detectors) as Array<keyof SecretDetectors>).map((detector) => {
            const info = DETECTOR_INFO[detector]
            return (
              <div
                key={detector}
                className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Checkbox
                  id={detector}
                  checked={config.detectors[detector]}
                  onCheckedChange={() => handleDetectorToggle(detector)}
                />
                <div className="flex-1 min-w-0">
                  <label htmlFor={detector} className="text-sm font-medium cursor-pointer">
                    {info.label}
                  </label>
                  <p className="text-xs text-muted-foreground mt-0.5">{info.description}</p>
                  <code className="text-xs text-muted-foreground bg-muted px-1 rounded mt-1 inline-block">
                    {info.example}
                  </code>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Custom Patterns */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Eigene Muster</Label>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Hinzufugen
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Eigenes Secret-Muster</DialogTitle>
                <DialogDescription>
                  Definieren Sie ein Regex-Muster fur eigene Secrets.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    placeholder="z.B. Interner API Key"
                    value={newPattern.name}
                    onChange={(e) => setNewPattern({ ...newPattern, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Regex-Muster</Label>
                  <Input
                    placeholder="z.B. INT_[A-Z0-9]{20}"
                    value={newPattern.pattern}
                    onChange={(e) => setNewPattern({ ...newPattern, pattern: e.target.value })}
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Beispiel: INT_ABC123XYZ456...
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Abbrechen
                </Button>
                <Button
                  onClick={handleAddPattern}
                  disabled={!newPattern.name || !newPattern.pattern}
                >
                  Hinzufugen
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {config.customPatterns.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4 border border-dashed rounded-lg">
            Keine eigenen Muster definiert
          </p>
        ) : (
          <div className="space-y-2">
            {config.customPatterns.map((pattern) => (
              <div
                key={pattern.id}
                className={`flex items-center justify-between p-3 border rounded-lg ${
                  pattern.enabled ? '' : 'opacity-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Switch
                    checked={pattern.enabled}
                    onCheckedChange={() => handleTogglePattern(pattern.id)}
                  />
                  <div>
                    <span className="font-medium text-sm">{pattern.name}</span>
                    <code className="text-xs text-muted-foreground ml-2 bg-muted px-1 rounded">
                      {pattern.pattern}
                    </code>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => handleRemovePattern(pattern.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action */}
      <div className="space-y-2">
        <Label>Aktion bei Erkennung</Label>
        <Select
          value={config.action.type}
          onValueChange={(type: GuardrailActionType) =>
            onChange({ ...config, action: { ...config.action, type } })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ACTION_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {config.action.type === 'sanitize' && (
          <div className="space-y-2 mt-2">
            <Label>Ersetzungstext</Label>
            <Input
              value={config.action.replacement || '[SECRET_REDACTED]'}
              onChange={(e) =>
                onChange({ ...config, action: { ...config.action, replacement: e.target.value } })
              }
              placeholder="[SECRET_REDACTED]"
            />
          </div>
        )}
      </div>
    </div>
  )
}
