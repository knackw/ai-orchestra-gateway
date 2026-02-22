'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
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
import { Settings2, Info } from 'lucide-react'
import { ModelPreferences as ModelPreferencesType } from '@/lib/actions/dashboard/proxy-config'

interface ModelPreferencesProps {
  preferences: ModelPreferencesType
  availableModels: { id: string; name: string; provider: string }[]
  onChange: (preferences: ModelPreferencesType) => void
  disabled?: boolean
}

export function ModelPreferences({
  preferences,
  availableModels,
  onChange,
  disabled,
}: ModelPreferencesProps) {
  const handleChange = (key: keyof ModelPreferencesType, value: string | number | undefined) => {
    onChange({ ...preferences, [key]: value })
  }

  // Group models by provider
  const modelsByProvider = availableModels.reduce((acc, model) => {
    if (!acc[model.provider]) acc[model.provider] = []
    acc[model.provider].push(model)
    return acc
  }, {} as Record<string, typeof availableModels>)

  return (
    <TooltipProvider>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-purple-500" />
            <CardTitle className="text-base">Model-Einstellungen</CardTitle>
          </div>
          <CardDescription>
            Standard-Einstellungen fur Ihre API-Anfragen
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Default Model */}
          <div className="space-y-2">
            <Label className="text-sm">Standard-Modell</Label>
            <Select
              value={preferences.defaultModel}
              onValueChange={(v) => handleChange('defaultModel', v)}
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Modell wahlen" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(modelsByProvider).map(([provider, models]) => (
                  <div key={provider}>
                    <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
                      {provider}
                    </div>
                    {models.map((model) => (
                      <SelectItem key={model.id} value={model.id}>
                        {model.name}
                      </SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Fallback Model */}
          <div className="space-y-2">
            <div className="flex items-center gap-1">
              <Label className="text-sm">Fallback-Modell</Label>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="max-w-xs text-xs">
                    Wird verwendet, wenn das Standard-Modell nicht verfugbar ist.
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
            <Select
              value={preferences.fallbackModel || 'none'}
              onValueChange={(v) => handleChange('fallbackModel', v === 'none' ? undefined : v)}
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Kein Fallback" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Kein Fallback</SelectItem>
                {Object.entries(modelsByProvider).map(([provider, models]) => (
                  <div key={provider}>
                    <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
                      {provider}
                    </div>
                    {models
                      .filter((m) => m.id !== preferences.defaultModel)
                      .map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          {model.name}
                        </SelectItem>
                      ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Max Tokens */}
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
                      Maximale Lange der Antwort. 1 Token ~ 4 Zeichen.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <span className="text-sm font-mono">{preferences.maxTokens}</span>
            </div>
            <Slider
              value={[preferences.maxTokens]}
              onValueChange={([v]) => handleChange('maxTokens', v)}
              min={256}
              max={8192}
              step={256}
              disabled={disabled}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>256</span>
              <span>8192</span>
            </div>
          </div>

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
                      0 = deterministisch<br />
                      0.7 = ausgewogen<br />
                      1+ = sehr kreativ
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <span className="text-sm font-mono">{preferences.temperature.toFixed(1)}</span>
            </div>
            <Slider
              value={[preferences.temperature]}
              onValueChange={([v]) => handleChange('temperature', v)}
              min={0}
              max={1.5}
              step={0.1}
              disabled={disabled}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Prazise</span>
              <span>Kreativ</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}

export default ModelPreferences
