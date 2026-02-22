'use client'

import { useState } from 'react'
import { FileWarning, Info, Plus, X, ChevronDown, ChevronRight } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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

import type { ContentModerationConfig, GuardrailActionType } from '@/lib/guardrails'
import { TOPICAL_ALIGNMENT_TEMPLATES } from '@/lib/guardrails/defaults'

interface ContentModerationSectionProps {
  config: ContentModerationConfig
  onChange: (config: ContentModerationConfig) => void
}

const ACTION_OPTIONS: { value: GuardrailActionType; label: string }[] = [
  { value: 'block', label: 'Blockieren' },
  { value: 'sanitize', label: 'Bereinigen' },
  { value: 'warn', label: 'Warnen' },
  { value: 'log', label: 'Nur Loggen' },
]

export function ContentModerationSection({
  config,
  onChange,
}: ContentModerationSectionProps) {
  const [keywordsOpen, setKeywordsOpen] = useState(true)
  const [nsfwOpen, setNsfwOpen] = useState(false)
  const [topicalOpen, setTopicalOpen] = useState(false)
  const [newKeyword, setNewKeyword] = useState('')

  const handleKeywordsChange = (updates: Partial<typeof config.keywords>) => {
    onChange({
      ...config,
      keywords: { ...config.keywords, ...updates },
    })
  }

  const handleNsfwChange = (updates: Partial<typeof config.nsfw>) => {
    onChange({
      ...config,
      nsfw: { ...config.nsfw, ...updates },
    })
  }

  const handleTopicalChange = (updates: Partial<typeof config.topicalAlignment>) => {
    onChange({
      ...config,
      topicalAlignment: { ...config.topicalAlignment, ...updates },
    })
  }

  const addKeyword = () => {
    if (!newKeyword.trim()) return
    const keyword = newKeyword.trim()
    if (!config.keywords.blocklist.includes(keyword)) {
      handleKeywordsChange({
        blocklist: [...config.keywords.blocklist, keyword],
      })
    }
    setNewKeyword('')
  }

  const removeKeyword = (keyword: string) => {
    handleKeywordsChange({
      blocklist: config.keywords.blocklist.filter((k) => k !== keyword),
    })
  }

  const applyTopicTemplate = (templateId: string) => {
    const template = TOPICAL_ALIGNMENT_TEMPLATES[templateId as keyof typeof TOPICAL_ALIGNMENT_TEMPLATES]
    if (template) {
      handleTopicalChange({
        allowedTopics: template.prompt,
        enabled: true,
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Keyword Filter */}
      <Collapsible open={keywordsOpen} onOpenChange={setKeywordsOpen}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
          <div className="flex items-center gap-2">
            {keywordsOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            <FileWarning className="h-4 w-4 text-yellow-500" />
            <span className="font-medium">Keyword-Filter</span>
            <Badge variant={config.keywords.enabled ? 'default' : 'secondary'} className="ml-2">
              {config.keywords.blocklist.length} Keywords
            </Badge>
          </div>
          <Switch
            checked={config.keywords.enabled}
            onCheckedChange={(enabled) => handleKeywordsChange({ enabled })}
            onClick={(e) => e.stopPropagation()}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4 space-y-4">
          <p className="text-sm text-muted-foreground">
            Blockiert Anfragen, die bestimmte Keywords enthalten.
          </p>

          {/* Add Keyword */}
          <div className="flex gap-2">
            <Input
              placeholder="Keyword eingeben..."
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addKeyword()}
              disabled={!config.keywords.enabled}
            />
            <Button
              variant="outline"
              onClick={addKeyword}
              disabled={!config.keywords.enabled || !newKeyword.trim()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Keyword List */}
          {config.keywords.blocklist.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {config.keywords.blocklist.map((keyword) => (
                <Badge key={keyword} variant="secondary" className="pr-1">
                  {keyword}
                  <button
                    onClick={() => removeKeyword(keyword)}
                    className="ml-1 p-0.5 hover:bg-muted-foreground/20 rounded"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          {/* Options */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="case-sensitive"
                checked={config.keywords.caseSensitive}
                onCheckedChange={(caseSensitive) => handleKeywordsChange({ caseSensitive })}
                disabled={!config.keywords.enabled}
              />
              <Label htmlFor="case-sensitive" className="text-sm">
                Gross-/Kleinschreibung beachten
              </Label>
            </div>
          </div>

          {/* Action */}
          <div className="space-y-2">
            <Label>Aktion bei Treffer</Label>
            <Select
              value={config.keywords.action.type}
              onValueChange={(type: GuardrailActionType) =>
                handleKeywordsChange({ action: { ...config.keywords.action, type } })
              }
              disabled={!config.keywords.enabled}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACTION_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* NSFW Detection */}
      <Collapsible open={nsfwOpen} onOpenChange={setNsfwOpen}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
          <div className="flex items-center gap-2">
            {nsfwOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            <FileWarning className="h-4 w-4 text-red-500" />
            <span className="font-medium">NSFW-Erkennung</span>
            <Badge variant={config.nsfw.enabled ? 'default' : 'secondary'} className="ml-2">
              {config.nsfw.enabled ? 'LLM-basiert' : 'Inaktiv'}
            </Badge>
          </div>
          <Switch
            checked={config.nsfw.enabled}
            onCheckedChange={(enabled) => handleNsfwChange({ enabled })}
            onClick={(e) => e.stopPropagation()}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4 space-y-4">
          <p className="text-sm text-muted-foreground">
            Erkennt unangemessene Inhalte (sexuell explizit, gewaltverherrlichend, etc.)
            mittels LLM-Analyse.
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
                    Je niedriger der Wert, desto strenger die Erkennung.
                  </TooltipContent>
                </Tooltip>
              </div>
              <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded">
                {config.nsfw.threshold.toFixed(2)}
              </span>
            </div>
            <Slider
              value={[config.nsfw.threshold]}
              onValueChange={([v]) => handleNsfwChange({ threshold: v })}
              min={0.1}
              max={1.0}
              step={0.05}
              disabled={!config.nsfw.enabled}
            />
          </div>

          {/* Custom Prompt */}
          <div className="space-y-2">
            <Label>Eigener Erkennungs-Prompt (optional)</Label>
            <Textarea
              placeholder="Analysiere den folgenden Text auf unangemessene Inhalte..."
              value={config.nsfw.customPrompt || ''}
              onChange={(e) => handleNsfwChange({ customPrompt: e.target.value || undefined })}
              disabled={!config.nsfw.enabled}
              rows={3}
            />
          </div>

          {/* Action */}
          <div className="space-y-2">
            <Label>Aktion bei Erkennung</Label>
            <Select
              value={config.nsfw.action.type}
              onValueChange={(type: GuardrailActionType) =>
                handleNsfwChange({ action: { ...config.nsfw.action, type } })
              }
              disabled={!config.nsfw.enabled}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACTION_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Topical Alignment */}
      <Collapsible open={topicalOpen} onOpenChange={setTopicalOpen}>
        <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
          <div className="flex items-center gap-2">
            {topicalOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            <FileWarning className="h-4 w-4 text-blue-500" />
            <span className="font-medium">Themen-Eingrenzung</span>
            <Badge variant={config.topicalAlignment.enabled ? 'default' : 'secondary'} className="ml-2">
              {config.topicalAlignment.enabled ? 'Aktiv' : 'Inaktiv'}
            </Badge>
          </div>
          <Switch
            checked={config.topicalAlignment.enabled}
            onCheckedChange={(enabled) => handleTopicalChange({ enabled })}
            onClick={(e) => e.stopPropagation()}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4 space-y-4">
          <p className="text-sm text-muted-foreground">
            Stellt sicher, dass Anfragen nur zu vordefinierten Themen bearbeitet werden.
          </p>

          {/* Templates */}
          <div className="space-y-2">
            <Label>Vorlage verwenden</Label>
            <Select onValueChange={applyTopicTemplate} disabled={!config.topicalAlignment.enabled}>
              <SelectTrigger>
                <SelectValue placeholder="Vorlage wahlen..." />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TOPICAL_ALIGNMENT_TEMPLATES).map(([id, template]) => (
                  <SelectItem key={id} value={id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Custom Topics */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Label>Erlaubte Themen / Scope-Definition</Label>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-3.5 w-3.5 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  Beschreiben Sie, welche Themen der Bot behandeln darf und welche nicht.
                </TooltipContent>
              </Tooltip>
            </div>
            <Textarea
              placeholder="Dieser Assistent darf nur Fragen zu..."
              value={config.topicalAlignment.allowedTopics}
              onChange={(e) => handleTopicalChange({ allowedTopics: e.target.value })}
              disabled={!config.topicalAlignment.enabled}
              rows={5}
            />
          </div>

          {/* Threshold */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Strenge</Label>
              <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded">
                {config.topicalAlignment.threshold.toFixed(2)}
              </span>
            </div>
            <Slider
              value={[config.topicalAlignment.threshold]}
              onValueChange={([v]) => handleTopicalChange({ threshold: v })}
              min={0.1}
              max={1.0}
              step={0.05}
              disabled={!config.topicalAlignment.enabled}
            />
          </div>

          {/* Action */}
          <div className="space-y-2">
            <Label>Aktion bei Themen-Verletzung</Label>
            <Select
              value={config.topicalAlignment.action.type}
              onValueChange={(type: GuardrailActionType) =>
                handleTopicalChange({ action: { ...config.topicalAlignment.action, type } })
              }
              disabled={!config.topicalAlignment.enabled}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACTION_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
