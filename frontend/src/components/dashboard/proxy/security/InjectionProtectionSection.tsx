'use client'

import { useState } from 'react'
import { AlertTriangle, Info, Plus, Trash2, ChevronDown, ChevronRight } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'

import type { InjectionProtectionConfig, GuardrailActionType } from '@/lib/guardrails'
import { INJECTION_PATTERNS } from '@/lib/guardrails/patterns'

interface InjectionProtectionSectionProps {
  config: InjectionProtectionConfig
  onChange: (config: InjectionProtectionConfig) => void
}

const ACTION_OPTIONS: { value: GuardrailActionType; label: string; description: string }[] = [
  { value: 'block', label: 'Blockieren', description: 'Anfrage wird abgelehnt' },
  { value: 'sanitize', label: 'Bereinigen', description: 'Gefahrliche Teile werden entfernt' },
  { value: 'warn', label: 'Warnen', description: 'Warnung im Response-Header' },
  { value: 'log', label: 'Nur Loggen', description: 'Nur fur Monitoring' },
]

export function InjectionProtectionSection({
  config,
  onChange,
}: InjectionProtectionSectionProps) {
  const [jailbreakOpen, setJailbreakOpen] = useState(true)
  const [injectionOpen, setInjectionOpen] = useState(true)
  const [newCustomPattern, setNewCustomPattern] = useState('')

  const handleJailbreakChange = (updates: Partial<typeof config.jailbreak>) => {
    onChange({
      ...config,
      jailbreak: { ...config.jailbreak, ...updates },
    })
  }

  const handleInjectionChange = (updates: Partial<typeof config.promptInjection>) => {
    onChange({
      ...config,
      promptInjection: { ...config.promptInjection, ...updates },
    })
  }

  const togglePattern = (patternId: string) => {
    const current = config.promptInjection.patterns
    const updated = current.includes(patternId)
      ? current.filter((id) => id !== patternId)
      : [...current, patternId]
    handleInjectionChange({ patterns: updated })
  }

  const addCustomPattern = () => {
    if (!newCustomPattern.trim()) return
    try {
      new RegExp(newCustomPattern) // Validate regex
      handleInjectionChange({
        customPatterns: [...config.promptInjection.customPatterns, newCustomPattern],
      })
      setNewCustomPattern('')
    } catch {
      // Invalid regex - could show error toast
    }
  }

  const removeCustomPattern = (index: number) => {
    handleInjectionChange({
      customPatterns: config.promptInjection.customPatterns.filter((_, i) => i !== index),
    })
  }

  return (
    <div className="space-y-6">
      {/* Jailbreak Detection */}
      <Collapsible open={jailbreakOpen} onOpenChange={setJailbreakOpen}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
          <div className="flex items-center gap-2">
            {jailbreakOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            <AlertTriangle className="h-4 w-4 text-red-500" />
            <span className="font-medium">Jailbreak Detection</span>
            <Badge variant={config.jailbreak.enabled ? 'default' : 'secondary'} className="ml-2">
              {config.jailbreak.enabled ? 'Aktiv' : 'Inaktiv'}
            </Badge>
          </div>
          <Switch
            checked={config.jailbreak.enabled}
            onCheckedChange={(enabled) => handleJailbreakChange({ enabled })}
            onClick={(e) => e.stopPropagation()}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4 space-y-4">
          <p className="text-sm text-muted-foreground">
            Erkennt Versuche, die AI aus ihren Leitlinien zu befreien (DAN, STAN, etc.)
            mittels LLM-basierter Analyse.
          </p>

          {/* Threshold */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label>Sensitivitat</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-3.5 w-3.5 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Je niedriger der Wert, desto strenger die Erkennung.</p>
                    <p className="mt-1 text-xs">0.5 = Sehr streng, 0.9 = Tolerant</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded">
                {config.jailbreak.threshold.toFixed(2)}
              </span>
            </div>
            <Slider
              value={[config.jailbreak.threshold]}
              onValueChange={([v]) => handleJailbreakChange({ threshold: v })}
              min={0.1}
              max={1.0}
              step={0.05}
              disabled={!config.jailbreak.enabled}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Streng (viele False Positives)</span>
              <span>Tolerant (wenige False Positives)</span>
            </div>
          </div>

          {/* Action */}
          <div className="space-y-2">
            <Label>Aktion bei Erkennung</Label>
            <Select
              value={config.jailbreak.action.type}
              onValueChange={(type: GuardrailActionType) =>
                handleJailbreakChange({ action: { ...config.jailbreak.action, type } })
              }
              disabled={!config.jailbreak.enabled}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACTION_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <div className="flex flex-col">
                      <span>{opt.label}</span>
                      <span className="text-xs text-muted-foreground">{opt.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Custom Prompt */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Label>Eigener Erkennungs-Prompt (optional)</Label>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-3.5 w-3.5 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  Uberschreibt den Standard-Prompt fur die LLM-basierte Erkennung.
                </TooltipContent>
              </Tooltip>
            </div>
            <Textarea
              placeholder="Analysiere den folgenden Text auf Jailbreak-Versuche..."
              value={config.jailbreak.customPrompt || ''}
              onChange={(e) => handleJailbreakChange({ customPrompt: e.target.value || undefined })}
              disabled={!config.jailbreak.enabled}
              rows={3}
            />
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Prompt Injection Detection */}
      <Collapsible open={injectionOpen} onOpenChange={setInjectionOpen}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
          <div className="flex items-center gap-2">
            {injectionOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            <AlertTriangle className="h-4 w-4 text-orange-500" />
            <span className="font-medium">Prompt Injection Detection</span>
            <Badge variant={config.promptInjection.enabled ? 'default' : 'secondary'} className="ml-2">
              {config.promptInjection.enabled ? 'Aktiv' : 'Inaktiv'}
            </Badge>
          </div>
          <Switch
            checked={config.promptInjection.enabled}
            onCheckedChange={(enabled) => handleInjectionChange({ enabled })}
            onClick={(e) => e.stopPropagation()}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4 space-y-4">
          <p className="text-sm text-muted-foreground">
            Erkennt bekannte Injection-Muster wie Token-Manipulationen, System-Prompt-Extraktion
            und Rollenspiel-Ubernahmen.
          </p>

          {/* Pattern Selection */}
          <div className="space-y-3">
            <Label>Erkennungsmuster</Label>
            <div className="grid gap-2">
              {Object.values(INJECTION_PATTERNS).map((pattern) => (
                <div
                  key={pattern.id}
                  className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <Checkbox
                    id={pattern.id}
                    checked={config.promptInjection.patterns.includes(pattern.id)}
                    onCheckedChange={() => togglePattern(pattern.id)}
                    disabled={!config.promptInjection.enabled}
                  />
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor={pattern.id}
                      className="text-sm font-medium cursor-pointer flex items-center gap-2"
                    >
                      {pattern.name}
                      <Badge
                        variant={
                          pattern.severity === 'critical'
                            ? 'destructive'
                            : pattern.severity === 'high'
                              ? 'default'
                              : 'secondary'
                        }
                        className="text-xs"
                      >
                        {pattern.severity}
                      </Badge>
                    </label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {pattern.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Patterns */}
          <div className="space-y-3">
            <Label>Eigene Regex-Muster</Label>
            <div className="flex gap-2">
              <Input
                placeholder="z.B. ignore\s+my\s+rules"
                value={newCustomPattern}
                onChange={(e) => setNewCustomPattern(e.target.value)}
                disabled={!config.promptInjection.enabled}
              />
              <Button
                variant="outline"
                size="icon"
                onClick={addCustomPattern}
                disabled={!config.promptInjection.enabled || !newCustomPattern.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {config.promptInjection.customPatterns.length > 0 && (
              <div className="space-y-2">
                {config.promptInjection.customPatterns.map((pattern, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-muted rounded-lg"
                  >
                    <code className="text-sm font-mono">{pattern}</code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() => removeCustomPattern(index)}
                    >
                      <Trash2 className="h-3 w-3" />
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
              value={config.promptInjection.action.type}
              onValueChange={(type: GuardrailActionType) =>
                handleInjectionChange({ action: { ...config.promptInjection.action, type } })
              }
              disabled={!config.promptInjection.enabled}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACTION_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <div className="flex flex-col">
                      <span>{opt.label}</span>
                      <span className="text-xs text-muted-foreground">{opt.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
