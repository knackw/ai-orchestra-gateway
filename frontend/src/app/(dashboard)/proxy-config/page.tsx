'use client'

import { useState, useEffect, useCallback } from 'react'
import { Settings2, Save, Loader2, Shield, ShieldAlert, Cpu, Code2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'

import { PrivacyShieldSettings } from '@/components/dashboard/proxy/PrivacyShieldSettings'
import { CustomRegexRules } from '@/components/dashboard/proxy/CustomRegexRules'
import { ModelPreferences } from '@/components/dashboard/proxy/ModelPreferences'
import { ProxyTestPanel } from '@/components/dashboard/proxy/ProxyTestPanel'
import { SecurityTestPanel } from '@/components/dashboard/proxy/SecurityTestPanel'
import { ApiEndpointInfo } from '@/components/dashboard/proxy/ApiEndpointInfo'
import { SecurityGuardrailsTab } from '@/components/dashboard/proxy/security/SecurityGuardrailsTab'
import { CodeExamples } from '@/components/shared/CodeExamples'

import {
  getProxyConfig,
  saveProxyConfig,
  addCustomRule,
  updateCustomRule,
  deleteCustomRule,
  testProxyRequest,
  getUserApiKey,
  getAvailableModels,
  ProxyConfig,
  CustomRegexRule,
} from '@/lib/actions/dashboard/proxy-config'
import { ProxyApiConfig } from '@/lib/code-templates'
import { SecurityGuardrailsConfig, ProxyConfigTab } from '@/lib/guardrails'
import { DEFAULT_SECURITY_GUARDRAILS } from '@/lib/guardrails/defaults'

const PROXY_URL = process.env.NEXT_PUBLIC_PROXY_URL || 'https://api.ai-orchestra.com/v1'

const TABS: { id: ProxyConfigTab; label: string; icon: React.ReactNode }[] = [
  { id: 'privacy', label: 'Privacy Shield', icon: <Shield className="h-4 w-4" /> },
  { id: 'security', label: 'Security Guardrails', icon: <ShieldAlert className="h-4 w-4" /> },
  { id: 'model', label: 'Model', icon: <Cpu className="h-4 w-4" /> },
  { id: 'api', label: 'API & Code', icon: <Code2 className="h-4 w-4" /> },
]

export default function ProxyConfigPage() {
  const [activeTab, setActiveTab] = useState<ProxyConfigTab>('privacy')
  const [config, setConfig] = useState<ProxyConfig | null>(null)
  const [securityConfig, setSecurityConfig] = useState<SecurityGuardrailsConfig>(
    DEFAULT_SECURITY_GUARDRAILS
  )
  const [apiKey, setApiKey] = useState<{ key: string; masked: string } | null>(null)
  const [availableModels, setAvailableModels] = useState<
    { id: string; name: string; provider: string }[]
  >([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [configData, keyData, modelsData] = await Promise.all([
        getProxyConfig(),
        getUserApiKey(),
        getAvailableModels(),
      ])
      setConfig(configData)
      setApiKey(keyData)
      setAvailableModels(modelsData)
      // Load security config from configData if available
      if (configData.securityGuardrails) {
        setSecurityConfig(configData.securityGuardrails)
      }
    } catch (error) {
      toast.error('Fehler beim Laden der Konfiguration')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleConfigChange = (updates: Partial<ProxyConfig>) => {
    if (!config) return
    setConfig({ ...config, ...updates })
    setHasChanges(true)
  }

  const handleSecurityConfigChange = (updates: Partial<SecurityGuardrailsConfig>) => {
    setSecurityConfig((prev) => ({ ...prev, ...updates }))
    setHasChanges(true)
  }

  const handleSave = async () => {
    if (!config) return

    setSaving(true)
    try {
      await saveProxyConfig({
        ...config,
        securityGuardrails: securityConfig,
      })
      toast.success('Konfiguration gespeichert')
      setHasChanges(false)
    } catch (error) {
      toast.error('Fehler beim Speichern')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handleAddRule = async (rule: Omit<CustomRegexRule, 'id' | 'createdAt'>) => {
    try {
      const newRule = await addCustomRule(rule)
      setConfig((prev) =>
        prev
          ? { ...prev, customRules: [...prev.customRules, newRule] }
          : prev
      )
      toast.success('Regel hinzugefugt')
    } catch (error) {
      toast.error('Fehler beim Hinzufugen')
      console.error(error)
    }
  }

  const handleUpdateRule = async (
    ruleId: string,
    updates: Partial<Omit<CustomRegexRule, 'id' | 'createdAt'>>
  ) => {
    try {
      await updateCustomRule(ruleId, updates)
      setConfig((prev) =>
        prev
          ? {
              ...prev,
              customRules: prev.customRules.map((r) =>
                r.id === ruleId ? { ...r, ...updates } : r
              ),
            }
          : prev
      )
    } catch (error) {
      toast.error('Fehler beim Aktualisieren')
      console.error(error)
    }
  }

  const handleDeleteRule = async (ruleId: string) => {
    try {
      await deleteCustomRule(ruleId)
      setConfig((prev) =>
        prev
          ? {
              ...prev,
              customRules: prev.customRules.filter((r) => r.id !== ruleId),
            }
          : prev
      )
      toast.success('Regel geloscht')
    } catch (error) {
      toast.error('Fehler beim Loschen')
      console.error(error)
    }
  }

  const handleTest = useCallback(async (text: string) => {
    return testProxyRequest(text)
  }, [])

  // Build code config for examples
  const codeConfig: ProxyApiConfig = {
    proxyUrl: PROXY_URL,
    apiKey: apiKey?.key || 'YOUR_API_KEY',
    model: config?.modelPreferences.defaultModel || 'claude-3-5-sonnet-20241022',
    temperature: config?.modelPreferences.temperature || 0.7,
    maxTokens: config?.modelPreferences.maxTokens || 4096,
    privacyShieldEnabled: config?.privacyShield.enabled ?? true,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!config) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          Konfiguration konnte nicht geladen werden
        </p>
        <Button variant="outline" className="mt-4" onClick={loadData}>
          Erneut versuchen
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Settings2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">API Konfiguration</h1>
            <p className="text-muted-foreground text-sm">
              Konfigurieren Sie Ihren Proxy-Zugang, Privacy Shield und Security Guardrails
            </p>
          </div>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving || !hasChanges}
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Speichert...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Speichern
            </>
          )}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as ProxyConfigTab)}
        className="space-y-6"
      >
        <TabsList className="grid grid-cols-4 w-full max-w-2xl">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="flex items-center gap-2">
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Privacy Shield Tab */}
        <TabsContent value="privacy" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <PrivacyShieldSettings
                config={config.privacyShield}
                onChange={(privacyShield) =>
                  handleConfigChange({ privacyShield })
                }
              />

              <CustomRegexRules
                rules={config.customRules}
                onAdd={handleAddRule}
                onUpdate={handleUpdateRule}
                onDelete={handleDeleteRule}
              />
            </div>

            <div>
              <ProxyTestPanel onTest={handleTest} />
            </div>
          </div>
        </TabsContent>

        {/* Security Guardrails Tab */}
        <TabsContent value="security" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SecurityGuardrailsTab
                config={securityConfig}
                onChange={handleSecurityConfigChange}
              />
            </div>
            <div className="lg:col-span-1">
              <div className="sticky top-4">
                <SecurityTestPanel
                  privacyConfig={config.privacyShield}
                  securityConfig={securityConfig}
                  onPiiTest={handleTest}
                />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Model Tab */}
        <TabsContent value="model" className="space-y-6">
          <div className="max-w-2xl">
            <ModelPreferences
              preferences={config.modelPreferences}
              availableModels={availableModels}
              onChange={(modelPreferences) =>
                handleConfigChange({ modelPreferences })
              }
            />
          </div>
        </TabsContent>

        {/* API & Code Tab */}
        <TabsContent value="api" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ApiEndpointInfo
              proxyUrl={PROXY_URL}
              apiKey={apiKey}
            />

            <CodeExamples
              mode="proxy"
              config={codeConfig}
              title="Code-Beispiele fur Proxy"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
