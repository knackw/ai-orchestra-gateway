'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Copy, Check, Eye, EyeOff, Globe, Key, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

interface ApiEndpointInfoProps {
  proxyUrl: string
  apiKey: { key: string; masked: string } | null
  onRegenerateKey?: () => void
  disabled?: boolean
}

export function ApiEndpointInfo({
  proxyUrl,
  apiKey,
  onRegenerateKey,
  disabled,
}: ApiEndpointInfoProps) {
  const [copied, setCopied] = useState<'url' | 'key' | null>(null)
  const [showKey, setShowKey] = useState(false)

  const handleCopy = async (type: 'url' | 'key', value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(type)
      toast.success('In Zwischenablage kopiert')
      setTimeout(() => setCopied(null), 2000)
    } catch {
      toast.error('Kopieren fehlgeschlagen')
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-cyan-500" />
          <CardTitle className="text-base">API Endpoint</CardTitle>
        </div>
        <CardDescription>
          Verwenden Sie diese Informationen in Ihrer Anwendung
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Proxy URL */}
        <div className="space-y-2">
          <Label className="text-sm">Proxy URL</Label>
          <div className="flex gap-2">
            <Input
              value={proxyUrl}
              readOnly
              className="font-mono text-sm bg-muted"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleCopy('url', proxyUrl)}
            >
              {copied === 'url' ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            OpenAI-kompatible API. Verwenden Sie diese URL als{' '}
            <code className="bg-muted px-1 py-0.5 rounded">base_url</code>
          </p>
        </div>

        {/* API Key */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm flex items-center gap-1">
              <Key className="h-3.5 w-3.5" />
              API Key
            </Label>
            {onRegenerateKey && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={onRegenerateKey}
                disabled={disabled}
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Neu generieren
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                value={showKey ? apiKey?.key || '' : apiKey?.masked || 'sk-ao-...'}
                readOnly
                className="font-mono text-sm bg-muted pr-10"
                type={showKey ? 'text' : 'password'}
              />
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full"
                onClick={() => setShowKey(!showKey)}
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => apiKey && handleCopy('key', apiKey.key)}
              disabled={!apiKey}
            >
              {copied === 'key' ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Behandeln Sie diesen Key vertraulich. Speichern Sie ihn niemals im
            Client-Code.
          </p>
        </div>

        {/* Quick Info */}
        <div className="bg-muted/50 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              OpenAI-kompatibel
            </Badge>
            <Badge variant="secondary" className="text-xs">
              REST API
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Die API ist vollstandig kompatibel mit dem OpenAI SDK.
            Ersetzen Sie einfach die <code>base_url</code> und <code>api_key</code>.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

export default ApiEndpointInfo
