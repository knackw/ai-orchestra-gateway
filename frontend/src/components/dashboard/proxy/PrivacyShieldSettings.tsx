'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Shield, Mail, Phone, CreditCard, Building2, User, MapPin } from 'lucide-react'
import { PrivacyShieldConfig } from '@/lib/actions/dashboard/proxy-config'

interface PrivacyShieldSettingsProps {
  config: PrivacyShieldConfig
  onChange: (config: PrivacyShieldConfig) => void
  disabled?: boolean
}

const FILTER_OPTIONS = [
  {
    key: 'filterEmail' as const,
    label: 'E-Mail Adressen',
    icon: Mail,
    description: 'max@beispiel.de -> [EMAIL]',
    stable: true,
  },
  {
    key: 'filterPhone' as const,
    label: 'Telefonnummern',
    icon: Phone,
    description: '+49 171 1234567 -> [TELEFON]',
    stable: true,
  },
  {
    key: 'filterIban' as const,
    label: 'IBAN / Bankdaten',
    icon: Building2,
    description: 'DE89370400440... -> [IBAN]',
    stable: true,
  },
  {
    key: 'filterCreditCard' as const,
    label: 'Kreditkartennummern',
    icon: CreditCard,
    description: '4111 1111 1111 1111 -> [KREDITKARTE]',
    stable: true,
  },
  {
    key: 'filterNames' as const,
    label: 'Namen',
    icon: User,
    description: 'Max Mustermann -> [NAME]',
    stable: false,
  },
  {
    key: 'filterAddresses' as const,
    label: 'Adressen',
    icon: MapPin,
    description: 'Musterstr. 1, 12345 Berlin -> [ADRESSE]',
    stable: false,
  },
]

export function PrivacyShieldSettings({
  config,
  onChange,
  disabled,
}: PrivacyShieldSettingsProps) {
  const handleToggle = (key: keyof PrivacyShieldConfig, value: boolean) => {
    onChange({ ...config, [key]: value })
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-500" />
            <CardTitle className="text-base">Privacy Shield</CardTitle>
          </div>
          <Switch
            checked={config.enabled}
            onCheckedChange={(checked) => handleToggle('enabled', checked)}
            disabled={disabled}
          />
        </div>
        <CardDescription>
          Automatische PII-Anonymisierung vor dem Senden an LLM-Provider
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <Label className="text-sm font-medium">Basis-Filter</Label>
          {FILTER_OPTIONS.filter((o) => o.stable).map((option) => {
            const Icon = option.icon
            return (
              <div
                key={option.key}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">{option.label}</div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {option.description}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={config[option.key]}
                  onCheckedChange={(checked) => handleToggle(option.key, checked)}
                  disabled={disabled || !config.enabled}
                />
              </div>
            )
          })}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Label className="text-sm font-medium">Erweiterte Filter</Label>
            <Badge variant="outline" className="text-xs">Experimentell</Badge>
          </div>
          {FILTER_OPTIONS.filter((o) => !o.stable).map((option) => {
            const Icon = option.icon
            return (
              <div
                key={option.key}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">{option.label}</div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {option.description}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={config[option.key]}
                  onCheckedChange={(checked) => handleToggle(option.key, checked)}
                  disabled={disabled || !config.enabled}
                />
              </div>
            )
          })}
        </div>

        {!config.enabled && (
          <div className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 text-xs p-2 rounded">
            Privacy Shield ist deaktiviert. Ihre Daten werden ungeschutzt an LLM-Provider gesendet.
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default PrivacyShieldSettings
