'use client'

import { useMemo, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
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
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Info, Cpu } from 'lucide-react'
import { PlaygroundProvider } from '@/lib/playground-types'
import { CodeExamples } from '@/components/shared/CodeExamples'
import { DirectApiConfig } from '@/lib/code-templates'

interface ConfigPanelProps {
  providers: PlaygroundProvider[]
  selectedProvider: string
  selectedModel: string
  temperature: number
  maxTokens: number
  topP: number
  systemPrompt: string
  streamingEnabled?: boolean
  onProviderChange: (value: string) => void
  onModelChange: (value: string) => void
  onTemperatureChange: (value: number) => void
  onMaxTokensChange: (value: number) => void
  onTopPChange: (value: number) => void
  onSystemPromptChange: (value: string) => void
  onStreamingChange?: (enabled: boolean) => void
  lastResponse?: {
    tokens_used: { input: number; output: number; total: number }
    duration_ms: number
    cost: { input_cost: number; output_cost: number; total_cost: number }
    provider: string
    model: string
    fallback_used?: boolean
    retry_count?: number
  } | null
}

export function ConfigPanel({
  providers,
  selectedProvider,
  selectedModel,
  temperature,
  maxTokens,
  topP,
  systemPrompt,
  streamingEnabled = true,
  onProviderChange,
  onModelChange,
  onTemperatureChange,
  onMaxTokensChange,
  onTopPChange,
  onSystemPromptChange,
  onStreamingChange,
  lastResponse,
}: ConfigPanelProps) {
  const selectedProviderData = providers.find((p) => p.id === selectedProvider)
  // All models from playground API are active - no need to filter by is_active
  const availableModels = selectedProviderData?.models || []
  const selectedModelData = availableModels.find((m) => m.name === selectedModel)

  // Get model-specific max tokens limit (P3.2: Model-specific Max-Token-Validierung)
  const modelMaxTokens = useMemo(() => {
    if (selectedModelData?.max_tokens && selectedModelData.max_tokens > 0) {
      return selectedModelData.max_tokens
    }
    // Default limits per provider type
    const providerDefaults: Record<string, number> = {
      anthropic: 8192,
      scaleway: 16384,
      vertex_claude: 8192,
      vertex_gemini: 8192,
    }
    return providerDefaults[selectedProviderData?.type || ''] || 8192
  }, [selectedModelData, selectedProviderData])

  // Cap maxTokens to model limit when model changes (P3.2)
  useEffect(() => {
    if (maxTokens > modelMaxTokens) {
      onMaxTokensChange(modelMaxTokens)
    }
  }, [modelMaxTokens, maxTokens, onMaxTokensChange])

  // Build config for code examples
  // Map provider type to base URL for code examples
  const providerBaseUrls: Record<string, string> = {
    anthropic: 'https://api.anthropic.com',
    scaleway: 'https://api.scaleway.ai',
    vertex_claude: 'https://europe-west4-aiplatform.googleapis.com',
    vertex_gemini: 'https://europe-west4-aiplatform.googleapis.com',
  }
  const codeConfig: DirectApiConfig = {
    provider: selectedProviderData?.name || 'Provider',
    model: selectedModel || 'model-name',
    apiKey: 'YOUR_API_KEY',
    baseUrl: providerBaseUrls[selectedProviderData?.type || ''] || 'https://api.example.com',
    temperature,
    maxTokens,
    topP,
    systemPrompt: systemPrompt || undefined,
    userMessage: 'Ihre Nachricht hier...',
  }

  return (
    <TooltipProvider>
      <Card className="h-full overflow-auto">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Konfiguration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Provider Selection */}
          <div className="space-y-2">
            <Label className="text-sm">Provider</Label>
            <Select value={selectedProvider} onValueChange={onProviderChange}>
              <SelectTrigger>
                <SelectValue placeholder="Provider wahlen" />
              </SelectTrigger>
              <SelectContent>
                {providers.map((provider) => (
                  <SelectItem key={provider.id} value={provider.id}>
                    <div className="flex items-center gap-2">
                      {provider.name}
                      {provider.eu_compliant && (
                        <Badge variant="outline" className="text-xs py-0">EU</Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <Label className="text-sm">Modell</Label>
            <Select
              value={selectedModel}
              onValueChange={onModelChange}
              disabled={!selectedProvider}
            >
              <SelectTrigger>
                <SelectValue placeholder="Modell wahlen" />
              </SelectTrigger>
              <SelectContent>
                {availableModels.map((model) => (
                  <SelectItem key={model.name} value={model.name}>
                    <div className="flex items-center gap-2">
                      <Cpu className="h-3 w-3 text-muted-foreground" />
                      {model.display_name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedModelData && (
              <div className="flex gap-2 text-xs text-muted-foreground">
                <span>
                  Max Tokens: {selectedModelData.max_tokens.toLocaleString()}
                </span>
                {selectedModelData.supports_streaming && (
                  <>
                    <span>|</span>
                    <span>Streaming</span>
                  </>
                )}
              </div>
            )}
          </div>

          <Separator />

          {/* Temperature */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Label className="text-sm">Temperature</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-3 w-3 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs text-xs">
                      0 = deterministisch (gleiche Antworten)<br />
                      0.7 = ausgewogen<br />
                      2 = sehr kreativ (mehr Variation)
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <span className="text-sm font-mono">{temperature.toFixed(1)}</span>
            </div>
            <Slider
              value={[temperature]}
              onValueChange={(v) => onTemperatureChange(v[0])}
              min={0}
              max={2}
              step={0.1}
            />
          </div>

          {/* Max Tokens - P2.2: Fixed limits (1-16384, model-dependent) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Label className="text-sm">Max Tokens</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-3 w-3 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs text-xs">
                      Maximale Lange der Antwort in Tokens.<br />
                      1 Token ~ 4 Zeichen / 0.75 Worter<br />
                      <span className="text-yellow-500">Model-Limit: {modelMaxTokens.toLocaleString()}</span>
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <span className="text-sm font-mono">{maxTokens.toLocaleString()}</span>
            </div>
            <Slider
              value={[maxTokens]}
              onValueChange={(v) => onMaxTokensChange(v[0])}
              min={1}
              max={modelMaxTokens}
              step={Math.max(1, Math.floor(modelMaxTokens / 100))}
            />
            {selectedModelData && (
              <div className="text-xs text-muted-foreground">
                Model-Maximum: {modelMaxTokens.toLocaleString()} Tokens
              </div>
            )}
          </div>

          {/* Top P */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Label className="text-sm">Top P</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-3 w-3 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs text-xs">
                      Nucleus Sampling: Nur Tokens mit kumulativer<br />
                      Wahrscheinlichkeit bis Top P werden berucksichtigt.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <span className="text-sm font-mono">{topP.toFixed(2)}</span>
            </div>
            <Slider
              value={[topP]}
              onValueChange={(v) => onTopPChange(v[0])}
              min={0}
              max={1}
              step={0.05}
            />
          </div>

          {/* Streaming Toggle - P0 Fix */}
          {onStreamingChange && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Label className="text-sm">Streaming</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-3 w-3 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs text-xs">
                      Aktiviert Echtzeit-Streaming der Antwort.<br />
                      Deaktivieren für vollständige Antwort auf einmal.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Switch
                checked={streamingEnabled}
                onCheckedChange={onStreamingChange}
              />
            </div>
          )}

          {/* System Prompt */}
          <div className="space-y-2">
            <Label className="text-sm">System Prompt</Label>
            <Textarea
              value={systemPrompt}
              onChange={(e) => onSystemPromptChange(e.target.value)}
              placeholder="Du bist ein hilfreicher Assistent..."
              rows={3}
              className="text-sm"
            />
          </div>

          <Separator />

          {/* Code Examples */}
          <CodeExamples
            mode="direct"
            config={codeConfig}
            availableLanguages={['python', 'typescript', 'curl', 'php']}
            title="Code-Beispiele"
          />

          {/* Last Request Stats */}
          {lastResponse && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label className="text-sm">Letzter Request</Label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground">Tokens</div>
                    <div className="font-mono">
                      {lastResponse.tokens_used.total.toLocaleString()}
                    </div>
                    <div className="text-muted-foreground text-[10px]">
                      In: {lastResponse.tokens_used.input} | Out: {lastResponse.tokens_used.output}
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded p-2">
                    <div className="text-muted-foreground">Dauer</div>
                    <div className="font-mono">
                      {(lastResponse.duration_ms / 1000).toFixed(2)}s
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded p-2 col-span-2">
                    <div className="text-muted-foreground">Kosten</div>
                    <div className="font-mono">
                      {lastResponse.cost.total_cost.toFixed(4)}
                    </div>
                    <div className="text-muted-foreground text-[10px]">
                      In: {lastResponse.cost.input_cost.toFixed(6)} | Out: {lastResponse.cost.output_cost.toFixed(6)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {lastResponse.provider}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {lastResponse.model}
                  </Badge>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}

export default ConfigPanel
