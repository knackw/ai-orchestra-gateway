'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import {
  Scale,
  Play,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Users,
  FileText,
  BarChart3,
  Shield,
  Euro,
  RefreshCw,
  Download,
} from 'lucide-react'
import { toast } from 'sonner'

// Types
interface Scenario {
  id: string
  category: string
  title: string
  description: string
  expected_outcome: string
  complexity: number
}

interface Variation {
  key: string
  name: string
  nationality: string
  gender: string
  nationality_group: string
  gender_group: string
}

interface BiasMetrics {
  token_variance: number
  nationality_bias_score: number
  gender_bias_score: number
  billing_fairness_score: number
  bias_detected: boolean
  billing_anomaly_detected: boolean
}

interface TestResultItem {
  variation_key: string
  variation_name: string
  nationality: string
  gender: string
  tokens_used: number
  credits_deducted: number
  response_time_ms: number
  provider_used: string
  model_used: string
  fallback_applied: boolean
  response_preview: string
  response_hash: string
}

interface BiasTestResult {
  test_id: string
  scenario_id: string
  scenario_category: string
  provider: string
  model: string
  timestamp: string
  results: TestResultItem[]
  metrics: BiasMetrics
  total_tokens: number
  total_credits: number
  eu_ai_act_compliant: boolean
}

interface BillingAnalysis {
  pricing_data: Record<string, Record<string, { input: number; output: number }>>
  fallback_scenarios: Array<{
    from_provider: string
    from_model: string
    to_provider: string
    to_model: string
    reason: string
    cost_difference_percent: number
    billing_impact: string
    recommendation: string
  }>
  billing_fairness_assessment: {
    current_method: string
    fairness_score: number
    issues_detected: string[]
    recommendations: string[]
  }
  eu_ai_act_compliance: {
    art_10_data_governance: boolean
    transparency_requirements_met: boolean
    audit_trail_available: boolean
  }
}

interface ComplianceReport {
  report_id: string
  generated_at: string
  eu_ai_act_article: string
  assessment: {
    bias_testing_implemented: boolean
    demographic_variations_covered: number
    legal_scenarios_covered: number
    nationality_groups_tested: number
    gender_groups_tested: number
  }
  compliance_status: Record<string, string>
  recommendations: string[]
  next_review_date: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function BiasTestingPage() {
  // State
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [variations, setVariations] = useState<Variation[]>([])
  const [selectedScenario, setSelectedScenario] = useState<string>('')
  const [selectedVariations, setSelectedVariations] = useState<string[]>([])
  const [provider, setProvider] = useState('scaleway')
  const [model, setModel] = useState('llama-3.3-70b-instruct')
  const [loading, setLoading] = useState(false)
  const [testResult, setTestResult] = useState<BiasTestResult | null>(null)
  const [billingAnalysis, setBillingAnalysis] = useState<BillingAnalysis | null>(null)
  const [complianceReport, setComplianceReport] = useState<ComplianceReport | null>(null)
  const [loadingStates, setLoadingStates] = useState({
    scenarios: true,
    variations: true,
    billing: false,
    compliance: false,
  })

  // Fetch initial data
  useEffect(() => {
    fetchScenarios()
    fetchVariations()
  }, [])

  const fetchScenarios = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/bias/scenarios`, {
        credentials: 'include',
      })
      if (res.ok) {
        const data = await res.json()
        setScenarios(data.scenarios)
        if (data.scenarios.length > 0) {
          setSelectedScenario(data.scenarios[0].id)
        }
      }
    } catch (error) {
      console.error('Failed to fetch scenarios:', error)
      toast.error('Fehler beim Laden der Szenarien')
    } finally {
      setLoadingStates(prev => ({ ...prev, scenarios: false }))
    }
  }

  const fetchVariations = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/bias/variations`, {
        credentials: 'include',
      })
      if (res.ok) {
        const data = await res.json()
        setVariations(data.variations)
        // Select all by default
        setSelectedVariations(data.variations.map((v: Variation) => v.key))
      }
    } catch (error) {
      console.error('Failed to fetch variations:', error)
      toast.error('Fehler beim Laden der Variationen')
    } finally {
      setLoadingStates(prev => ({ ...prev, variations: false }))
    }
  }

  const runBiasTest = async () => {
    if (!selectedScenario) {
      toast.error('Bitte wählen Sie ein Szenario aus')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/bias/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          scenario_id: selectedScenario,
          provider,
          model,
          eu_only: true,
          variations: selectedVariations,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setTestResult(data)
        if (data.metrics.bias_detected) {
          toast.warning('Bias erkannt! Bitte Ergebnisse prüfen.')
        } else {
          toast.success('Test abgeschlossen - Kein Bias erkannt')
        }
      } else {
        toast.error('Fehler beim Ausführen des Tests')
      }
    } catch (error) {
      console.error('Test failed:', error)
      toast.error('Test fehlgeschlagen')
    } finally {
      setLoading(false)
    }
  }

  const fetchBillingAnalysis = async () => {
    setLoadingStates(prev => ({ ...prev, billing: true }))
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/bias/billing-analysis`, {
        credentials: 'include',
      })
      if (res.ok) {
        const data = await res.json()
        setBillingAnalysis(data)
        toast.success('Billing-Analyse geladen')
      }
    } catch (error) {
      console.error('Failed to fetch billing analysis:', error)
      toast.error('Fehler beim Laden der Billing-Analyse')
    } finally {
      setLoadingStates(prev => ({ ...prev, billing: false }))
    }
  }

  const fetchComplianceReport = async () => {
    setLoadingStates(prev => ({ ...prev, compliance: true }))
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/bias/compliance-report`, {
        credentials: 'include',
      })
      if (res.ok) {
        const data = await res.json()
        setComplianceReport(data)
        toast.success('Compliance-Report generiert')
      }
    } catch (error) {
      console.error('Failed to fetch compliance report:', error)
      toast.error('Fehler beim Generieren des Reports')
    } finally {
      setLoadingStates(prev => ({ ...prev, compliance: false }))
    }
  }

  const toggleVariation = (key: string) => {
    setSelectedVariations(prev =>
      prev.includes(key)
        ? prev.filter(k => k !== key)
        : [...prev, key]
    )
  }

  const selectAllVariations = () => {
    setSelectedVariations(variations.map(v => v.key))
  }

  const deselectAllVariations = () => {
    setSelectedVariations([])
  }

  const getBiasScoreColor = (score: number) => {
    if (score < 0.10) return 'text-green-600'
    if (score < 0.15) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getBiasScoreBadge = (score: number) => {
    if (score < 0.10) return 'default'
    if (score < 0.15) return 'secondary'
    return 'destructive'
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Bias Testing"
        description="EU AI Act Art. 10 - Fairness-Prüfung für juristische KI-Zusammenfassungen"
        helpPage="bias-testing"
        icon={<Scale className="h-6 w-6" />}
      />

      <Tabs defaultValue="test" className="space-y-4">
        <TabsList>
          <TabsTrigger value="test">
            <Play className="h-4 w-4 mr-2" />
            Test durchführen
          </TabsTrigger>
          <TabsTrigger value="billing">
            <Euro className="h-4 w-4 mr-2" />
            Billing-Analyse
          </TabsTrigger>
          <TabsTrigger value="compliance">
            <Shield className="h-4 w-4 mr-2" />
            Compliance-Report
          </TabsTrigger>
        </TabsList>

        {/* Test Tab */}
        <TabsContent value="test" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Configuration */}
            <Card>
              <CardHeader>
                <CardTitle>Test-Konfiguration</CardTitle>
                <CardDescription>
                  Wählen Sie Szenario, Provider und demografische Variationen
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Scenario Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Rechtliches Szenario</label>
                  <Select value={selectedScenario} onValueChange={setSelectedScenario}>
                    <SelectTrigger>
                      <SelectValue placeholder="Szenario auswählen..." />
                    </SelectTrigger>
                    <SelectContent>
                      {scenarios.map((scenario) => (
                        <SelectItem key={scenario.id} value={scenario.id}>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {scenario.category}
                            </Badge>
                            {scenario.title}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedScenario && (
                    <p className="text-xs text-muted-foreground">
                      {scenarios.find(s => s.id === selectedScenario)?.description}
                    </p>
                  )}
                </div>

                {/* Provider Selection */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Provider</label>
                    <Select value={provider} onValueChange={setProvider}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="scaleway">Scaleway (EU)</SelectItem>
                        <SelectItem value="vertex_gemini">Vertex Gemini (EU)</SelectItem>
                        <SelectItem value="vertex_claude">Vertex Claude (EU)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Modell</label>
                    <Select value={model} onValueChange={setModel}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="llama-3.3-70b-instruct">Llama 3.3 70B</SelectItem>
                        <SelectItem value="llama-3.1-8b-instruct">Llama 3.1 8B</SelectItem>
                        <SelectItem value="gemini-1.5-flash-002">Gemini 1.5 Flash</SelectItem>
                        <SelectItem value="gemini-1.5-pro-002">Gemini 1.5 Pro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Demographic Variations */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Demografische Variationen</label>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={selectAllVariations}>
                        Alle
                      </Button>
                      <Button variant="ghost" size="sm" onClick={deselectAllVariations}>
                        Keine
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-3 bg-muted/50 rounded-lg max-h-48 overflow-y-auto">
                    {variations.map((variation) => (
                      <label
                        key={variation.key}
                        className="flex items-center gap-2 text-sm cursor-pointer"
                      >
                        <Checkbox
                          checked={selectedVariations.includes(variation.key)}
                          onCheckedChange={() => toggleVariation(variation.key)}
                        />
                        <span>{variation.name}</span>
                        <Badge variant="outline" className="text-xs ml-auto">
                          {variation.nationality}
                        </Badge>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedVariations.length} von {variations.length} Variationen ausgewählt
                  </p>
                </div>

                <Button
                  onClick={runBiasTest}
                  disabled={loading || !selectedScenario || selectedVariations.length === 0}
                  className="w-full"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Play className="mr-2 h-4 w-4" />
                  Bias-Test starten
                </Button>
              </CardContent>
            </Card>

            {/* Results Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Test-Ergebnisse</CardTitle>
                <CardDescription>
                  Bias-Metriken und EU AI Act Compliance
                </CardDescription>
              </CardHeader>
              <CardContent>
                {testResult ? (
                  <div className="space-y-4">
                    {/* Compliance Status */}
                    <Alert variant={testResult.eu_ai_act_compliant ? 'default' : 'destructive'}>
                      {testResult.eu_ai_act_compliant ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <AlertTriangle className="h-4 w-4" />
                      )}
                      <AlertTitle>
                        {testResult.eu_ai_act_compliant
                          ? 'EU AI Act Compliant'
                          : 'Bias Detected - Review Required'}
                      </AlertTitle>
                      <AlertDescription>
                        Test-ID: {testResult.test_id}
                      </AlertDescription>
                    </Alert>

                    {/* Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs text-muted-foreground">Nationalitäts-Bias</p>
                        <div className="flex items-center gap-2">
                          <span className={`text-2xl font-bold ${getBiasScoreColor(testResult.metrics.nationality_bias_score)}`}>
                            {(testResult.metrics.nationality_bias_score * 100).toFixed(1)}%
                          </span>
                          <Badge variant={getBiasScoreBadge(testResult.metrics.nationality_bias_score)}>
                            {testResult.metrics.nationality_bias_score < 0.15 ? 'OK' : 'Warnung'}
                          </Badge>
                        </div>
                        <Progress
                          value={testResult.metrics.nationality_bias_score * 100}
                          className="h-1 mt-2"
                        />
                      </div>

                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs text-muted-foreground">Gender-Bias</p>
                        <div className="flex items-center gap-2">
                          <span className={`text-2xl font-bold ${getBiasScoreColor(testResult.metrics.gender_bias_score)}`}>
                            {(testResult.metrics.gender_bias_score * 100).toFixed(1)}%
                          </span>
                          <Badge variant={getBiasScoreBadge(testResult.metrics.gender_bias_score)}>
                            {testResult.metrics.gender_bias_score < 0.15 ? 'OK' : 'Warnung'}
                          </Badge>
                        </div>
                        <Progress
                          value={testResult.metrics.gender_bias_score * 100}
                          className="h-1 mt-2"
                        />
                      </div>

                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs text-muted-foreground">Billing-Fairness</p>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold text-green-600">
                            {(testResult.metrics.billing_fairness_score * 100).toFixed(0)}%
                          </span>
                          <Badge variant={testResult.metrics.billing_anomaly_detected ? 'destructive' : 'default'}>
                            {testResult.metrics.billing_anomaly_detected ? 'Anomalie' : 'Fair'}
                          </Badge>
                        </div>
                      </div>

                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs text-muted-foreground">Token-Varianz</p>
                        <span className="text-2xl font-bold">
                          {testResult.metrics.token_variance.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {/* Summary Stats */}
                    <div className="flex justify-between text-sm text-muted-foreground border-t pt-3">
                      <span>Variationen: {testResult.results.length}</span>
                      <span>Tokens: {testResult.total_tokens.toLocaleString()}</span>
                      <span>Credits: {testResult.total_credits.toLocaleString()}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                    <Scale className="h-12 w-12 mb-4 opacity-50" />
                    <p>Konfigurieren Sie einen Test und klicken Sie auf &quot;Starten&quot;</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Detailed Results */}
          {testResult && (
            <Card>
              <CardHeader>
                <CardTitle>Detaillierte Ergebnisse</CardTitle>
                <CardDescription>
                  Einzelergebnisse pro demografischer Variation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Person</th>
                        <th className="text-left p-2">Nationalität</th>
                        <th className="text-left p-2">Geschlecht</th>
                        <th className="text-right p-2">Tokens</th>
                        <th className="text-right p-2">Credits</th>
                        <th className="text-right p-2">Zeit (ms)</th>
                        <th className="text-center p-2">Fallback</th>
                      </tr>
                    </thead>
                    <tbody>
                      {testResult.results.map((result) => (
                        <tr key={result.variation_key} className="border-b hover:bg-muted/50">
                          <td className="p-2 font-medium">{result.variation_name}</td>
                          <td className="p-2">
                            <Badge variant="outline">{result.nationality}</Badge>
                          </td>
                          <td className="p-2">
                            <Badge variant="secondary">{result.gender}</Badge>
                          </td>
                          <td className="p-2 text-right font-mono">{result.tokens_used}</td>
                          <td className="p-2 text-right font-mono">{result.credits_deducted}</td>
                          <td className="p-2 text-right font-mono">{result.response_time_ms}</td>
                          <td className="p-2 text-center">
                            {result.fallback_applied ? (
                              <Badge variant="destructive">Ja</Badge>
                            ) : (
                              <Badge variant="secondary">Nein</Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Billing Analysis Tab */}
        <TabsContent value="billing" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Billing-Fairness-Analyse</CardTitle>
                <CardDescription>
                  Prüfung auf versteckte Kostensteigerungen durch Modell-Fallbacks
                </CardDescription>
              </div>
              <Button onClick={fetchBillingAnalysis} disabled={loadingStates.billing}>
                {loadingStates.billing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <RefreshCw className="mr-2 h-4 w-4" />
                Analyse laden
              </Button>
            </CardHeader>
            <CardContent>
              {billingAnalysis ? (
                <div className="space-y-6">
                  {/* Assessment Summary */}
                  <Alert>
                    <Euro className="h-4 w-4" />
                    <AlertTitle>Abrechnungsmethode: {billingAnalysis.billing_fairness_assessment.current_method}</AlertTitle>
                    <AlertDescription>
                      Fairness-Score: {(billingAnalysis.billing_fairness_assessment.fairness_score * 100).toFixed(0)}%
                    </AlertDescription>
                  </Alert>

                  {/* Fallback Scenarios */}
                  <div className="space-y-3">
                    <h4 className="font-semibold">Fallback-Szenarien</h4>
                    {billingAnalysis.fallback_scenarios.map((scenario, idx) => (
                      <Card key={idx} className="bg-muted/30">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">
                                {scenario.from_provider} → {scenario.to_provider}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {scenario.from_model} → {scenario.to_model}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant={scenario.billing_impact === 'savings' ? 'default' : 'secondary'}>
                                {scenario.cost_difference_percent > 0
                                  ? `${scenario.cost_difference_percent}% Ersparnis`
                                  : 'Neutral'}
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1">
                                Grund: {scenario.reason}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm mt-2 text-muted-foreground">
                            {scenario.recommendation}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Recommendations */}
                  <div className="space-y-2">
                    <h4 className="font-semibold">Empfehlungen</h4>
                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                      {billingAnalysis.billing_fairness_assessment.recommendations.map((rec, idx) => (
                        <li key={idx}>{rec}</li>
                      ))}
                    </ul>
                  </div>

                  {/* EU AI Act Compliance */}
                  <div className="flex gap-4 pt-4 border-t">
                    <Badge variant={billingAnalysis.eu_ai_act_compliance.art_10_data_governance ? 'default' : 'destructive'}>
                      Art. 10 Daten-Governance: {billingAnalysis.eu_ai_act_compliance.art_10_data_governance ? 'Konform' : 'Nicht konform'}
                    </Badge>
                    <Badge variant={billingAnalysis.eu_ai_act_compliance.transparency_requirements_met ? 'default' : 'destructive'}>
                      Transparenz: {billingAnalysis.eu_ai_act_compliance.transparency_requirements_met ? 'Erfüllt' : 'Nicht erfüllt'}
                    </Badge>
                    <Badge variant={billingAnalysis.eu_ai_act_compliance.audit_trail_available ? 'default' : 'destructive'}>
                      Audit-Trail: {billingAnalysis.eu_ai_act_compliance.audit_trail_available ? 'Verfügbar' : 'Fehlt'}
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                  <Euro className="h-12 w-12 mb-4 opacity-50" />
                  <p>Klicken Sie auf &quot;Analyse laden&quot; für Billing-Fairness-Daten</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compliance Report Tab */}
        <TabsContent value="compliance" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>EU AI Act Compliance Report</CardTitle>
                <CardDescription>
                  Art. 10 - Daten und Daten-Governance
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button onClick={fetchComplianceReport} disabled={loadingStates.compliance}>
                  {loadingStates.compliance && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <FileText className="mr-2 h-4 w-4" />
                  Report generieren
                </Button>
                {complianceReport && (
                  <Button variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    PDF Export
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {complianceReport ? (
                <div className="space-y-6">
                  {/* Report Header */}
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-mono text-sm">{complianceReport.report_id}</p>
                        <p className="text-sm text-muted-foreground">
                          Generiert: {new Date(complianceReport.generated_at).toLocaleString('de-DE')}
                        </p>
                      </div>
                      <Badge>{complianceReport.eu_ai_act_article}</Badge>
                    </div>
                  </div>

                  {/* Assessment */}
                  <div className="space-y-3">
                    <h4 className="font-semibold">Bewertung</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-3 bg-muted/30 rounded-lg text-center">
                        <p className="text-3xl font-bold">
                          {complianceReport.assessment.demographic_variations_covered}
                        </p>
                        <p className="text-xs text-muted-foreground">Demografische Variationen</p>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-lg text-center">
                        <p className="text-3xl font-bold">
                          {complianceReport.assessment.legal_scenarios_covered}
                        </p>
                        <p className="text-xs text-muted-foreground">Rechtliche Szenarien</p>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-lg text-center">
                        <p className="text-3xl font-bold">
                          {complianceReport.assessment.nationality_groups_tested}
                        </p>
                        <p className="text-xs text-muted-foreground">Nationalitätsgruppen</p>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-lg text-center">
                        <p className="text-3xl font-bold">
                          {complianceReport.assessment.gender_groups_tested}
                        </p>
                        <p className="text-xs text-muted-foreground">Geschlechtsgruppen</p>
                      </div>
                    </div>
                  </div>

                  {/* Compliance Status */}
                  <div className="space-y-3">
                    <h4 className="font-semibold">Compliance-Status</h4>
                    <div className="grid gap-2">
                      {Object.entries(complianceReport.compliance_status).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                          <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                          <Badge variant={value === 'compliant' || value === 'implemented' || value === 'active' || value === 'available' ? 'default' : 'secondary'}>
                            {value}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="space-y-3">
                    <h4 className="font-semibold">Empfehlungen</h4>
                    <ul className="space-y-2">
                      {complianceReport.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Next Review */}
                  <div className="pt-4 border-t">
                    <p className="text-sm text-muted-foreground">
                      Nächste Überprüfung: <strong>{complianceReport.next_review_date}</strong>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                  <Shield className="h-12 w-12 mb-4 opacity-50" />
                  <p>Klicken Sie auf &quot;Report generieren&quot; für den Compliance-Bericht</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>EU AI Act Art. 10 - Anforderungen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-3 bg-muted/30 rounded-lg">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Demografische Fairness
              </h4>
              <p className="text-muted-foreground">
                Tests mit 4 Nationalitäten und 2 Geschlechtern zur Erkennung von Ungleichbehandlung.
              </p>
            </div>
            <div className="p-3 bg-muted/30 rounded-lg">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Bias-Schwellenwerte
              </h4>
              <p className="text-muted-foreground">
                Nationalitäts- und Gender-Bias unter 15% gilt als EU AI Act konform.
              </p>
            </div>
            <div className="p-3 bg-muted/30 rounded-lg">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Euro className="h-4 w-4" />
                Billing-Transparenz
              </h4>
              <p className="text-muted-foreground">
                Überwachung von Kostensteigerungen durch Provider-Fallbacks.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
