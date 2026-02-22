'use client'

import { useState } from 'react'
import { Info, Plus, X, Globe, ShieldAlert } from 'lucide-react'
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

import type { URLManagementConfig, URLMode, URLScheme, GuardrailActionType } from '@/lib/guardrails'

interface URLManagementSectionProps {
  config: URLManagementConfig
  onChange: (config: URLManagementConfig) => void
}

const MODE_OPTIONS: { value: URLMode; label: string; description: string }[] = [
  { value: 'all', label: 'Alle erlauben', description: 'Alle URLs sind erlaubt (ausser Blocklist)' },
  { value: 'allowlist', label: 'Nur Whitelist', description: 'Nur URLs von erlaubten Domains' },
  { value: 'blocklist', label: 'Blocklist', description: 'Alle URLs ausser von blockierten Domains' },
]

const SCHEME_OPTIONS: { value: URLScheme; label: string; description: string }[] = [
  { value: 'https', label: 'HTTPS', description: 'Sichere Verbindungen' },
  { value: 'http', label: 'HTTP', description: 'Unverschlusselt' },
  { value: 'mailto', label: 'Mailto', description: 'E-Mail Links' },
  { value: 'tel', label: 'Tel', description: 'Telefon Links' },
  { value: 'ftp', label: 'FTP', description: 'Dateitransfer' },
]

const ACTION_OPTIONS: { value: GuardrailActionType; label: string }[] = [
  { value: 'sanitize', label: 'URL entfernen ([URL_REMOVED])' },
  { value: 'block', label: 'Anfrage blockieren' },
  { value: 'warn', label: 'Nur warnen' },
  { value: 'log', label: 'Nur loggen' },
]

export function URLManagementSection({
  config,
  onChange,
}: URLManagementSectionProps) {
  const [newAllowedDomain, setNewAllowedDomain] = useState('')
  const [newBlockedDomain, setNewBlockedDomain] = useState('')

  const addDomain = (type: 'allowed' | 'blocked') => {
    const domain = type === 'allowed' ? newAllowedDomain : newBlockedDomain
    if (!domain.trim()) return

    // Clean domain (remove protocol if present)
    const cleanDomain = domain.replace(/^https?:\/\//, '').split('/')[0].toLowerCase()

    if (type === 'allowed') {
      if (!config.allowedDomains.includes(cleanDomain)) {
        onChange({ ...config, allowedDomains: [...config.allowedDomains, cleanDomain] })
      }
      setNewAllowedDomain('')
    } else {
      if (!config.blockedDomains.includes(cleanDomain)) {
        onChange({ ...config, blockedDomains: [...config.blockedDomains, cleanDomain] })
      }
      setNewBlockedDomain('')
    }
  }

  const removeDomain = (type: 'allowed' | 'blocked', domain: string) => {
    if (type === 'allowed') {
      onChange({ ...config, allowedDomains: config.allowedDomains.filter((d) => d !== domain) })
    } else {
      onChange({ ...config, blockedDomains: config.blockedDomains.filter((d) => d !== domain) })
    }
  }

  const toggleScheme = (scheme: URLScheme) => {
    const current = config.allowedSchemes
    const updated = current.includes(scheme)
      ? current.filter((s) => s !== scheme)
      : [...current, scheme]
    onChange({ ...config, allowedSchemes: updated })
  }

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="space-y-3">
        <Label>URL-Modus</Label>
        <div className="grid gap-3 sm:grid-cols-3">
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...config, mode: opt.value })}
              className={`p-3 border rounded-lg text-left transition-colors ${
                config.mode === opt.value
                  ? 'border-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Globe className="h-4 w-4" />
                <span className="font-medium text-sm">{opt.label}</span>
              </div>
              <p className="text-xs text-muted-foreground">{opt.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Allowed Domains (for allowlist mode) */}
      {config.mode === 'allowlist' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Label>Erlaubte Domains</Label>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-3.5 w-3.5 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                Nur URLs von diesen Domains werden durchgelassen.
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="z.B. example.com"
              value={newAllowedDomain}
              onChange={(e) => setNewAllowedDomain(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addDomain('allowed')}
            />
            <Button
              variant="outline"
              onClick={() => addDomain('allowed')}
              disabled={!newAllowedDomain.trim()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {config.allowedDomains.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {config.allowedDomains.map((domain) => (
                <Badge key={domain} variant="secondary" className="pr-1">
                  {domain}
                  <button
                    onClick={() => removeDomain('allowed', domain)}
                    className="ml-1 p-0.5 hover:bg-muted-foreground/20 rounded"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Blocked Domains (for blocklist mode or all mode) */}
      {(config.mode === 'blocklist' || config.mode === 'all') && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Label>Blockierte Domains</Label>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-3.5 w-3.5 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                URLs von diesen Domains werden blockiert.
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="z.B. malicious.com"
              value={newBlockedDomain}
              onChange={(e) => setNewBlockedDomain(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addDomain('blocked')}
            />
            <Button
              variant="outline"
              onClick={() => addDomain('blocked')}
              disabled={!newBlockedDomain.trim()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {config.blockedDomains.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {config.blockedDomains.map((domain) => (
                <Badge key={domain} variant="destructive" className="pr-1">
                  {domain}
                  <button
                    onClick={() => removeDomain('blocked', domain)}
                    className="ml-1 p-0.5 hover:bg-destructive-foreground/20 rounded"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Allowed Schemes */}
      <div className="space-y-3">
        <Label>Erlaubte URL-Schemas</Label>
        <div className="flex flex-wrap gap-3">
          {SCHEME_OPTIONS.map((scheme) => (
            <div
              key={scheme.value}
              className="flex items-center gap-2 p-2 border rounded-lg"
            >
              <Checkbox
                id={scheme.value}
                checked={config.allowedSchemes.includes(scheme.value)}
                onCheckedChange={() => toggleScheme(scheme.value)}
              />
              <label htmlFor={scheme.value} className="text-sm cursor-pointer">
                <span className="font-medium">{scheme.label}</span>
                <span className="text-xs text-muted-foreground ml-1">
                  ({scheme.description})
                </span>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Security Options */}
      <div className="space-y-4">
        <Label>Sicherheitsoptionen</Label>

        {/* Block Userinfo */}
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-4 w-4 text-orange-500" />
            <div>
              <span className="text-sm font-medium">Credentials in URLs blockieren</span>
              <p className="text-xs text-muted-foreground">
                Blockiert URLs mit eingebetteten Benutzernamen/Passwort
              </p>
              <code className="text-xs bg-muted px-1 rounded">https://user:pass@host.com</code>
            </div>
          </div>
          <Switch
            checked={config.blockUserinfo}
            onCheckedChange={(blockUserinfo) => onChange({ ...config, blockUserinfo })}
          />
        </div>

        {/* Allow Subdomains */}
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div className="flex items-center gap-3">
            <Globe className="h-4 w-4 text-blue-500" />
            <div>
              <span className="text-sm font-medium">Subdomains erlauben</span>
              <p className="text-xs text-muted-foreground">
                example.com erlaubt auch sub.example.com
              </p>
            </div>
          </div>
          <Switch
            checked={config.allowSubdomains}
            onCheckedChange={(allowSubdomains) => onChange({ ...config, allowSubdomains })}
          />
        </div>

        {/* Phishing Check */}
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-4 w-4 text-red-500" />
            <div>
              <span className="text-sm font-medium">Phishing-Check</span>
              <p className="text-xs text-muted-foreground">
                Erkennt bekannte Phishing-Muster (Typosquatting)
              </p>
              <code className="text-xs bg-muted px-1 rounded">g00gle.com, paypa1.com</code>
            </div>
          </div>
          <Switch
            checked={config.phishingCheck.enabled}
            onCheckedChange={(enabled) =>
              onChange({ ...config, phishingCheck: { ...config.phishingCheck, enabled } })
            }
          />
        </div>
      </div>

      {/* Action */}
      <div className="space-y-2">
        <Label>Aktion bei URL-Verletzung</Label>
        <Select
          value={config.action.type}
          onValueChange={(type: GuardrailActionType) =>
            onChange({ ...config, action: { ...config.action, type } })
          }
        >
          <SelectTrigger className="w-[250px]">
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
              value={config.action.replacement || '[URL_REMOVED]'}
              onChange={(e) =>
                onChange({ ...config, action: { ...config.action, replacement: e.target.value } })
              }
              placeholder="[URL_REMOVED]"
            />
          </div>
        )}
      </div>
    </div>
  )
}
