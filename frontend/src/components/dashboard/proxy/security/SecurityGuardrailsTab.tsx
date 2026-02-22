'use client'

import { useState } from 'react'
import {
  ShieldAlert,
  AlertTriangle,
  Key,
  FileWarning,
  Link2,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Zap,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { InjectionProtectionSection } from './InjectionProtectionSection'
import { SecretDetectionSection } from './SecretDetectionSection'
import { ContentModerationSection } from './ContentModerationSection'
import { URLManagementSection } from './URLManagementSection'
import { CustomGuardrailsSection } from './CustomGuardrailsSection'
import { SecurityOverviewHelp, HelpDialog } from './SecurityHelp'

import type { SecurityGuardrailsConfig } from '@/lib/guardrails'
import { GUARDRAIL_PRESETS } from '@/lib/guardrails/defaults'

interface SecurityGuardrailsTabProps {
  config: SecurityGuardrailsConfig
  onChange: (updates: Partial<SecurityGuardrailsConfig>) => void
}

type SectionKey = 'injection' | 'secrets' | 'content' | 'urls' | 'custom'
type HelpTopic = 'injectionProtection' | 'secretDetection' | 'contentModeration' | 'urlManagement' | 'customGuardrails'

const SECTIONS: { key: SectionKey; label: string; icon: React.ReactNode; description: string; helpTopic: HelpTopic }[] = [
  {
    key: 'injection',
    label: 'Injection Protection',
    icon: <AlertTriangle className="h-4 w-4" />,
    description: 'Schutz vor Jailbreaks und Prompt Injections',
    helpTopic: 'injectionProtection',
  },
  {
    key: 'secrets',
    label: 'Secret Detection',
    icon: <Key className="h-4 w-4" />,
    description: 'Erkennung von API-Keys, Tokens und Passworten',
    helpTopic: 'secretDetection',
  },
  {
    key: 'content',
    label: 'Content Moderation',
    icon: <FileWarning className="h-4 w-4" />,
    description: 'Keyword-Filter, NSFW-Erkennung und Topic Alignment',
    helpTopic: 'contentModeration',
  },
  {
    key: 'urls',
    label: 'URL Management',
    icon: <Link2 className="h-4 w-4" />,
    description: 'URL-Filter, Phishing-Check und Domain-Listen',
    helpTopic: 'urlManagement',
  },
  {
    key: 'custom',
    label: 'Custom Guardrails',
    icon: <Sparkles className="h-4 w-4" />,
    description: 'Eigene Regeln mit LLM-Prompts definieren',
    helpTopic: 'customGuardrails',
  },
]

export function SecurityGuardrailsTab({ config, onChange }: SecurityGuardrailsTabProps) {
  const [expandedSections, setExpandedSections] = useState<SectionKey[]>(['injection', 'secrets'])

  const toggleSection = (key: SectionKey) => {
    setExpandedSections((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  const handlePresetChange = (presetId: string) => {
    const preset = GUARDRAIL_PRESETS[presetId as keyof typeof GUARDRAIL_PRESETS]
    if (preset) {
      onChange(preset.config)
    }
  }

  const getActiveCount = () => {
    let count = 0
    if (config.injectionProtection.enabled) count++
    if (config.secretDetection.enabled) count++
    if (config.contentModeration.enabled) count++
    if (config.urlManagement.enabled) count++
    if (config.customGuardrails.length > 0) count++
    return count
  }

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <ShieldAlert className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <CardTitle className="text-lg">Security Guardrails</CardTitle>
                <CardDescription>
                  Schutz vor Prompt Injection, Secrets-Leaks und schadhaften Inhalten
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <SecurityOverviewHelp />
              <Badge variant={config.enabled ? 'default' : 'secondary'}>
                {getActiveCount()} / 5 aktiv
              </Badge>
              <Switch
                id="guardrails-enabled"
                checked={config.enabled}
                onCheckedChange={(enabled) => onChange({ enabled })}
              />
            </div>
          </div>
        </CardHeader>
        {config.enabled && (
          <CardContent className="pt-0">
            <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <Label className="text-sm">Schnellkonfiguration</Label>
                <p className="text-xs text-muted-foreground">
                  Vordefinierte Einstellungen fur verschiedene Anwendungsfalle
                </p>
              </div>
              <Select onValueChange={handlePresetChange}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Preset wahlen..." />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(GUARDRAIL_PRESETS).map(([id, preset]) => (
                    <SelectItem key={id} value={id}>
                      <div className="flex flex-col">
                        <span>{preset.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {preset.description}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Sections */}
      {config.enabled && (
        <div className="space-y-4">
          {SECTIONS.map((section) => {
            const isExpanded = expandedSections.includes(section.key)
            const sectionConfig = getSectionConfig(config, section.key)
            const isEnabled = sectionConfig?.enabled ?? false

            return (
              <Card key={section.key} className={!isEnabled ? 'opacity-60' : ''}>
                <CardHeader className="cursor-pointer" onClick={() => toggleSection(section.key)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleSection(section.key)
                        }}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>
                      <div className="p-2 bg-muted rounded-lg">{section.icon}</div>
                      <div>
                        <CardTitle className="text-base">{section.label}</CardTitle>
                        <CardDescription className="text-sm">
                          {section.description}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div onClick={(e) => e.stopPropagation()}>
                        <HelpDialog topic={section.helpTopic} />
                      </div>
                      <Switch
                        checked={isEnabled}
                        onCheckedChange={(enabled) => {
                          handleSectionToggle(config, section.key, enabled, onChange)
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>
                </CardHeader>
                {isExpanded && isEnabled && (
                  <CardContent className="pt-0">
                    {renderSection(config, section.key, onChange)}
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Disabled State */}
      {!config.enabled && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <ShieldAlert className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">Security Guardrails deaktiviert</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Aktivieren Sie die Security Guardrails, um Ihre API-Anfragen vor Prompt Injections,
              Secrets-Leaks und schadhaften Inhalten zu schutzen.
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => onChange({ enabled: true })}
            >
              Jetzt aktivieren
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Helper functions
function getSectionConfig(
  config: SecurityGuardrailsConfig,
  key: SectionKey
): { enabled: boolean } | null {
  switch (key) {
    case 'injection':
      return config.injectionProtection
    case 'secrets':
      return config.secretDetection
    case 'content':
      return config.contentModeration
    case 'urls':
      return config.urlManagement
    case 'custom':
      return { enabled: config.customGuardrails.length > 0 }
  }
}

function handleSectionToggle(
  config: SecurityGuardrailsConfig,
  key: SectionKey,
  enabled: boolean,
  onChange: (updates: Partial<SecurityGuardrailsConfig>) => void
) {
  switch (key) {
    case 'injection':
      onChange({
        injectionProtection: { ...config.injectionProtection, enabled },
      })
      break
    case 'secrets':
      onChange({
        secretDetection: { ...config.secretDetection, enabled },
      })
      break
    case 'content':
      onChange({
        contentModeration: { ...config.contentModeration, enabled },
      })
      break
    case 'urls':
      onChange({
        urlManagement: { ...config.urlManagement, enabled },
      })
      break
    case 'custom':
      // Custom guardrails don't have a simple toggle
      break
  }
}

function renderSection(
  config: SecurityGuardrailsConfig,
  key: SectionKey,
  onChange: (updates: Partial<SecurityGuardrailsConfig>) => void
) {
  switch (key) {
    case 'injection':
      return (
        <InjectionProtectionSection
          config={config.injectionProtection}
          onChange={(injectionProtection) => onChange({ injectionProtection })}
        />
      )
    case 'secrets':
      return (
        <SecretDetectionSection
          config={config.secretDetection}
          onChange={(secretDetection) => onChange({ secretDetection })}
        />
      )
    case 'content':
      return (
        <ContentModerationSection
          config={config.contentModeration}
          onChange={(contentModeration) => onChange({ contentModeration })}
        />
      )
    case 'urls':
      return (
        <URLManagementSection
          config={config.urlManagement}
          onChange={(urlManagement) => onChange({ urlManagement })}
        />
      )
    case 'custom':
      return (
        <CustomGuardrailsSection
          guardrails={config.customGuardrails}
          onChange={(customGuardrails) => onChange({ customGuardrails })}
        />
      )
  }
}
