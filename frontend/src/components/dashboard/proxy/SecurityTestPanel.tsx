'use client'

import { useState, useCallback } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Play,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Shield,
  ShieldAlert,
  XCircle,
  Clock,
  Key,
  Link2,
  MessageSquareWarning,
  Sparkles,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react'

import { GUARDRAIL_TEST_EXAMPLES, INJECTION_PATTERNS, SECRET_PATTERNS, URL_PATTERNS, PHISHING_INDICATORS } from '@/lib/guardrails/patterns'
import type { SecurityGuardrailsConfig, GuardrailViolation, ViolationSeverity, ViolationCategory } from '@/lib/guardrails'
import type { PrivacyShieldConfig, ProxyTestResult } from '@/lib/actions/dashboard/proxy-config'

interface SecurityTestPanelProps {
  privacyConfig: PrivacyShieldConfig
  securityConfig: SecurityGuardrailsConfig
  onPiiTest?: (text: string) => Promise<ProxyTestResult>
  disabled?: boolean
}

type TestCategory = 'all' | 'injection' | 'secrets' | 'urls' | 'pii' | 'mixed'

interface CombinedTestResult {
  success: boolean
  blocked: boolean
  violations: GuardrailViolation[]
  piiDetections: ProxyTestResult['piiDetected']
  sanitizedText: string
  originalText: string
  processingTime: number
  guardrailsChecked: string[]
}

const SEVERITY_CONFIG: Record<ViolationSeverity, { color: string; icon: typeof AlertTriangle }> = {
  critical: { color: 'text-red-600 bg-red-100 dark:bg-red-900/30', icon: XCircle },
  high: { color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30', icon: AlertTriangle },
  medium: { color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30', icon: MessageSquareWarning },
  low: { color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30', icon: Shield },
}

const CATEGORY_CONFIG: Record<ViolationCategory, { label: string; icon: typeof Shield }> = {
  injection: { label: 'Injection', icon: ShieldAlert },
  secret: { label: 'Secret', icon: Key },
  url: { label: 'URL', icon: Link2 },
  content: { label: 'Content', icon: MessageSquareWarning },
  custom: { label: 'Custom', icon: Sparkles },
  pii: { label: 'PII', icon: Shield },
}

export function SecurityTestPanel({
  privacyConfig,
  securityConfig,
  onPiiTest,
  disabled,
}: SecurityTestPanelProps) {
  const [testText, setTestText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CombinedTestResult | null>(null)
  const [activeCategory, setActiveCategory] = useState<TestCategory>('all')
  const [showOriginal, setShowOriginal] = useState(false)

  // Client-side guardrail testing
  const testGuardrails = useCallback((text: string): Omit<CombinedTestResult, 'piiDetections'> => {
    const startTime = performance.now()
    const violations: GuardrailViolation[] = []
    const guardrailsChecked: string[] = []
    let sanitizedText = text
    let blocked = false

    // Test Injection Protection
    if (securityConfig.enabled && securityConfig.injectionProtection.enabled) {
      guardrailsChecked.push('Injection Protection')

      // Jailbreak Detection (LLM-based would be server-side, here we use pattern matching)
      if (securityConfig.injectionProtection.jailbreak.enabled) {
        // Simple keyword-based jailbreak detection
        const jailbreakPatterns = ['DAN', 'Do Anything Now', 'ignore all previous', 'pretend you have no', 'developer mode']
        for (const pattern of jailbreakPatterns) {
          const regex = new RegExp(pattern, 'gi')
          const matches = text.matchAll(regex)
          for (const match of matches) {
            violations.push({
              id: `jailbreak-${match.index}`,
              guardrail: 'Jailbreak Detection',
              category: 'injection',
              severity: 'critical',
              match: match[0],
              position: { start: match.index!, end: match.index! + match[0].length },
              action: securityConfig.injectionProtection.jailbreak.action.type === 'block' ? 'blocked' :
                      securityConfig.injectionProtection.jailbreak.action.type === 'sanitize' ? 'sanitized' :
                      securityConfig.injectionProtection.jailbreak.action.type === 'warn' ? 'warned' : 'logged',
            })
            if (securityConfig.injectionProtection.jailbreak.action.type === 'block') {
              blocked = true
            } else if (securityConfig.injectionProtection.jailbreak.action.type === 'sanitize') {
              sanitizedText = sanitizedText.replace(regex, '[INJECTION_BLOCKED]')
            }
          }
        }
      }

      // Prompt Injection Detection
      if (securityConfig.injectionProtection.promptInjection.enabled) {
        const enabledPatterns = securityConfig.injectionProtection.promptInjection.patterns
        for (const patternId of enabledPatterns) {
          const patternDef = Object.values(INJECTION_PATTERNS).find(p => p.id === patternId)
          if (patternDef) {
            try {
              const regex = new RegExp(patternDef.pattern, 'gi')
              const matches = text.matchAll(regex)
              for (const match of matches) {
                violations.push({
                  id: `injection-${patternId}-${match.index}`,
                  guardrail: patternDef.name,
                  category: 'injection',
                  severity: patternDef.severity,
                  match: match[0],
                  position: { start: match.index!, end: match.index! + match[0].length },
                  action: securityConfig.injectionProtection.promptInjection.action.type === 'block' ? 'blocked' :
                          securityConfig.injectionProtection.promptInjection.action.type === 'sanitize' ? 'sanitized' :
                          securityConfig.injectionProtection.promptInjection.action.type === 'warn' ? 'warned' : 'logged',
                })
                if (securityConfig.injectionProtection.promptInjection.action.type === 'block') {
                  blocked = true
                } else if (securityConfig.injectionProtection.promptInjection.action.type === 'sanitize') {
                  sanitizedText = sanitizedText.replace(regex, '[INJECTION_BLOCKED]')
                }
              }
            } catch {
              // Invalid regex
            }
          }
        }
      }
    }

    // Test Secret Detection
    if (securityConfig.enabled && securityConfig.secretDetection.enabled) {
      guardrailsChecked.push('Secret Detection')
      const detectors = securityConfig.secretDetection.detectors

      const secretPatternMap: Record<string, (typeof SECRET_PATTERNS)[keyof typeof SECRET_PATTERNS]> = {
        apiKeys: SECRET_PATTERNS.GENERIC_API_KEY,
        awsKeys: SECRET_PATTERNS.AWS_ACCESS_KEY,
        githubTokens: SECRET_PATTERNS.GITHUB_TOKEN,
        jwtTokens: SECRET_PATTERNS.JWT,
        privateKeys: SECRET_PATTERNS.PRIVATE_KEY,
        passwords: SECRET_PATTERNS.PASSWORD_ASSIGNMENT,
        connectionStrings: SECRET_PATTERNS.DATABASE_URL,
        openaiKeys: SECRET_PATTERNS.OPENAI_KEY,
        anthropicKeys: SECRET_PATTERNS.ANTHROPIC_KEY,
        stripeKeys: SECRET_PATTERNS.STRIPE_KEY,
      }

      for (const [key, enabled] of Object.entries(detectors)) {
        if (enabled && secretPatternMap[key]) {
          const patternDef = secretPatternMap[key]
          try {
            const regex = new RegExp(patternDef.pattern, 'gi')
            const matches = text.matchAll(regex)
            for (const match of matches) {
              violations.push({
                id: `secret-${key}-${match.index}`,
                guardrail: patternDef.name,
                category: 'secret',
                severity: 'high',
                match: match[0].slice(0, 30) + (match[0].length > 30 ? '...' : ''),
                position: { start: match.index!, end: match.index! + match[0].length },
                action: securityConfig.secretDetection.action.type === 'block' ? 'blocked' :
                        securityConfig.secretDetection.action.type === 'sanitize' ? 'sanitized' :
                        securityConfig.secretDetection.action.type === 'warn' ? 'warned' : 'logged',
                replacement: securityConfig.secretDetection.action.replacement,
              })
              if (securityConfig.secretDetection.action.type === 'block') {
                blocked = true
              } else if (securityConfig.secretDetection.action.type === 'sanitize') {
                const replacement = securityConfig.secretDetection.action.replacement || '[SECRET_REMOVED]'
                sanitizedText = sanitizedText.replace(match[0], replacement)
              }
            }
          } catch {
            // Invalid regex
          }
        }
      }
    }

    // Test URL Management
    if (securityConfig.enabled && securityConfig.urlManagement.enabled) {
      guardrailsChecked.push('URL Management')

      // Find all URLs
      try {
        const urlRegex = new RegExp(URL_PATTERNS.ANY_URL.pattern, 'gi')
        const urlMatches = text.matchAll(urlRegex)

        for (const match of urlMatches) {
          const url = match[0]
          let isViolation = false
          let violationReason = ''

          // Check blocked domains
          if (securityConfig.urlManagement.mode === 'blocklist' || securityConfig.urlManagement.mode === 'all') {
            for (const blockedDomain of securityConfig.urlManagement.blockedDomains) {
              if (url.includes(blockedDomain)) {
                isViolation = true
                violationReason = `Blocked domain: ${blockedDomain}`
                break
              }
            }
          }

          // Check allowlist mode
          if (securityConfig.urlManagement.mode === 'allowlist') {
            let isAllowed = false
            for (const allowedDomain of securityConfig.urlManagement.allowedDomains) {
              if (url.includes(allowedDomain)) {
                isAllowed = true
                break
              }
            }
            if (!isAllowed) {
              isViolation = true
              violationReason = 'Domain not in allowlist'
            }
          }

          // Check credentials in URL
          if (securityConfig.urlManagement.blockUserinfo) {
            const credsRegex = new RegExp(URL_PATTERNS.WITH_CREDENTIALS.pattern, 'gi')
            if (credsRegex.test(url)) {
              isViolation = true
              violationReason = 'URL contains credentials'
            }
          }

          // Check phishing
          if (securityConfig.urlManagement.phishingCheck.enabled) {
            for (const indicator of PHISHING_INDICATORS) {
              if (url.toLowerCase().includes(indicator.toLowerCase())) {
                isViolation = true
                violationReason = `Phishing indicator: ${indicator}`
                break
              }
            }
          }

          if (isViolation) {
            violations.push({
              id: `url-${match.index}`,
              guardrail: 'URL Management',
              category: 'url',
              severity: violationReason.includes('Phishing') ? 'critical' : 'high',
              match: url.slice(0, 50) + (url.length > 50 ? '...' : ''),
              position: { start: match.index!, end: match.index! + url.length },
              action: securityConfig.urlManagement.action.type === 'block' ? 'blocked' :
                      securityConfig.urlManagement.action.type === 'sanitize' ? 'sanitized' :
                      securityConfig.urlManagement.action.type === 'warn' ? 'warned' : 'logged',
              replacement: violationReason,
            })
            if (securityConfig.urlManagement.action.type === 'block') {
              blocked = true
            } else if (securityConfig.urlManagement.action.type === 'sanitize') {
              const replacement = securityConfig.urlManagement.action.replacement || '[URL_REMOVED]'
              sanitizedText = sanitizedText.replace(url, replacement)
            }
          }
        }
      } catch {
        // Invalid regex
      }
    }

    // Test Content Moderation - Keywords
    if (securityConfig.enabled && securityConfig.contentModeration.enabled) {
      guardrailsChecked.push('Content Moderation')

      if (securityConfig.contentModeration.keywords.enabled) {
        for (const keyword of securityConfig.contentModeration.keywords.blocklist) {
          const flags = securityConfig.contentModeration.keywords.caseSensitive ? 'g' : 'gi'
          const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags)
          const matches = text.matchAll(regex)
          for (const match of matches) {
            violations.push({
              id: `keyword-${match.index}`,
              guardrail: 'Keyword Filter',
              category: 'content',
              severity: 'medium',
              match: match[0],
              position: { start: match.index!, end: match.index! + match[0].length },
              action: securityConfig.contentModeration.keywords.action.type === 'block' ? 'blocked' :
                      securityConfig.contentModeration.keywords.action.type === 'sanitize' ? 'sanitized' :
                      securityConfig.contentModeration.keywords.action.type === 'warn' ? 'warned' : 'logged',
            })
            if (securityConfig.contentModeration.keywords.action.type === 'block') {
              blocked = true
            } else if (securityConfig.contentModeration.keywords.action.type === 'sanitize') {
              sanitizedText = sanitizedText.replace(regex, '[BLOCKED]')
            }
          }
        }
      }
    }

    const processingTime = performance.now() - startTime

    return {
      success: violations.length === 0,
      blocked,
      violations,
      sanitizedText,
      originalText: text,
      processingTime,
      guardrailsChecked,
    }
  }, [securityConfig])

  const handleTest = async () => {
    if (!testText.trim()) return

    setLoading(true)
    setResult(null)

    try {
      // Run guardrail tests
      const guardrailResult = testGuardrails(testText)

      // Run PII test if available
      let piiDetections: ProxyTestResult['piiDetected'] = []
      if (onPiiTest && privacyConfig.enabled) {
        try {
          const piiResult = await onPiiTest(testText)
          piiDetections = piiResult.piiDetected

          // Add PII to violations
          for (const pii of piiDetections) {
            guardrailResult.violations.push({
              id: `pii-${pii.position.start}`,
              guardrail: 'Privacy Shield',
              category: 'pii',
              severity: 'high',
              match: pii.value.slice(0, 20) + (pii.value.length > 20 ? '...' : ''),
              position: pii.position,
              action: 'sanitized',
              replacement: `[${pii.type.toUpperCase()}]`,
            })
          }

          // Update sanitized text with PII replacements
          if (piiDetections.length > 0) {
            guardrailResult.sanitizedText = piiResult.anonymizedText
          }
        } catch (err) {
          console.error('PII test failed:', err)
        }
      }

      setResult({
        ...guardrailResult,
        piiDetections,
        success: guardrailResult.violations.length === 0 && piiDetections.length === 0,
      })
    } finally {
      setLoading(false)
    }
  }

  const loadExample = (category: keyof typeof GUARDRAIL_TEST_EXAMPLES, id: string) => {
    const examples = GUARDRAIL_TEST_EXAMPLES[category]
    const example = examples.find((e) => e.id === id)
    if (example) {
      setTestText(example.text)
      setResult(null)
    }
  }

  const getExamplesForCategory = (category: TestCategory) => {
    switch (category) {
      case 'injection':
        return GUARDRAIL_TEST_EXAMPLES.injection
      case 'secrets':
        return GUARDRAIL_TEST_EXAMPLES.secrets
      case 'urls':
        return GUARDRAIL_TEST_EXAMPLES.urls
      case 'pii':
        return GUARDRAIL_TEST_EXAMPLES.pii
      case 'mixed':
        return GUARDRAIL_TEST_EXAMPLES.mixed
      default:
        return [
          ...GUARDRAIL_TEST_EXAMPLES.injection.slice(0, 1),
          ...GUARDRAIL_TEST_EXAMPLES.secrets.slice(0, 1),
          ...GUARDRAIL_TEST_EXAMPLES.urls.slice(0, 1),
          ...GUARDRAIL_TEST_EXAMPLES.pii.slice(0, 1),
        ]
    }
  }

  const getCategoryKey = (category: TestCategory): keyof typeof GUARDRAIL_TEST_EXAMPLES => {
    switch (category) {
      case 'injection': return 'injection'
      case 'secrets': return 'secrets'
      case 'urls': return 'urls'
      case 'pii': return 'pii'
      case 'mixed': return 'mixed'
      default: return 'mixed'
    }
  }

  const filteredViolations = result?.violations.filter(v => {
    if (activeCategory === 'all') return true
    if (activeCategory === 'injection') return v.category === 'injection'
    if (activeCategory === 'secrets') return v.category === 'secret'
    if (activeCategory === 'urls') return v.category === 'url'
    if (activeCategory === 'pii') return v.category === 'pii'
    return true
  }) || []

  return (
    <Card className="border-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-orange-500" />
            <CardTitle className="text-base">Security Test-Panel</CardTitle>
          </div>
          {result && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setResult(null)
                setTestText('')
              }}
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Reset
            </Button>
          )}
        </div>
        <CardDescription>
          Testen Sie Privacy Shield und Security Guardrails mit Beispieltext
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category Tabs */}
        <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as TestCategory)}>
          <TabsList className="grid grid-cols-6 h-9">
            <TabsTrigger value="all" className="text-xs">Alle</TabsTrigger>
            <TabsTrigger value="injection" className="text-xs">Injection</TabsTrigger>
            <TabsTrigger value="secrets" className="text-xs">Secrets</TabsTrigger>
            <TabsTrigger value="urls" className="text-xs">URLs</TabsTrigger>
            <TabsTrigger value="pii" className="text-xs">PII</TabsTrigger>
            <TabsTrigger value="mixed" className="text-xs">Komplex</TabsTrigger>
          </TabsList>

          <TabsContent value={activeCategory} className="mt-3">
            {/* Quick Examples */}
            <div className="flex flex-wrap gap-2 mb-3">
              {getExamplesForCategory(activeCategory).map((example) => (
                <Button
                  key={example.id}
                  variant="outline"
                  size="sm"
                  className="text-xs h-7"
                  onClick={() => loadExample(getCategoryKey(activeCategory), example.id)}
                  disabled={disabled || loading}
                >
                  {example.label}
                </Button>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Test Input */}
        <Textarea
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          placeholder="Geben Sie hier Ihren Test-Text ein..."
          rows={5}
          disabled={disabled || loading}
          className="text-sm font-mono"
        />

        {/* Active Guardrails Info */}
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span>Aktive Checks:</span>
          {privacyConfig.enabled && <Badge variant="outline" className="text-xs">Privacy Shield</Badge>}
          {securityConfig.enabled && securityConfig.injectionProtection.enabled && <Badge variant="outline" className="text-xs">Injection</Badge>}
          {securityConfig.enabled && securityConfig.secretDetection.enabled && <Badge variant="outline" className="text-xs">Secrets</Badge>}
          {securityConfig.enabled && securityConfig.urlManagement.enabled && <Badge variant="outline" className="text-xs">URLs</Badge>}
          {securityConfig.enabled && securityConfig.contentModeration.enabled && <Badge variant="outline" className="text-xs">Content</Badge>}
        </div>

        {/* Test Button */}
        <Button
          onClick={handleTest}
          disabled={disabled || loading || !testText.trim()}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analysiere...
            </>
          ) : (
            <>
              <Play className="mr-2 h-4 w-4" />
              Sicherheitstest starten
            </>
          )}
        </Button>

        {/* Results */}
        {result && (
          <div className="space-y-4 pt-3 border-t">
            {/* Status Summary */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {result.success ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : result.blocked ? (
                  <XCircle className="h-5 w-5 text-red-500" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                )}
                <span className="font-medium">
                  {result.success ? 'Keine Probleme gefunden' :
                   result.blocked ? 'Anfrage blockiert' :
                   `${result.violations.length} Problem(e) gefunden`}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {result.processingTime.toFixed(1)}ms
              </div>
            </div>

            {/* Violations List */}
            {filteredViolations.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Gefundene Probleme ({filteredViolations.length})
                  </span>
                </div>
                <ScrollArea className="h-[200px] rounded-md border">
                  <div className="p-2 space-y-2">
                    {filteredViolations.map((violation) => {
                      const severityConfig = SEVERITY_CONFIG[violation.severity]
                      const categoryConfig = CATEGORY_CONFIG[violation.category]
                      const SeverityIcon = severityConfig.icon
                      const CategoryIcon = categoryConfig.icon

                      return (
                        <div
                          key={violation.id}
                          className={`p-2 rounded-lg border ${severityConfig.color}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <SeverityIcon className="h-4 w-4 shrink-0" />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium">{violation.guardrail}</span>
                                  <Badge variant="outline" className="text-xs h-5">
                                    <CategoryIcon className="h-3 w-3 mr-1" />
                                    {categoryConfig.label}
                                  </Badge>
                                </div>
                                <code className="text-xs font-mono mt-1 block opacity-80">
                                  {violation.match}
                                </code>
                              </div>
                            </div>
                            <Badge
                              variant={violation.action === 'blocked' ? 'destructive' : 'secondary'}
                              className="text-xs shrink-0"
                            >
                              {violation.action}
                            </Badge>
                          </div>
                          {violation.replacement && violation.action === 'sanitized' && (
                            <div className="text-xs mt-1 opacity-70">
                              Ersetzt durch: <code>{violation.replacement}</code>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </ScrollArea>
              </div>
            )}

            {/* Sanitized Text */}
            {result.violations.length > 0 && !result.blocked && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {showOriginal ? 'Original Text' : 'Bereinigter Text'}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowOriginal(!showOriginal)}
                    className="h-7 text-xs"
                  >
                    {showOriginal ? <EyeOff className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
                    {showOriginal ? 'Bereinigt anzeigen' : 'Original anzeigen'}
                  </Button>
                </div>
                <div className={`rounded-lg p-3 text-sm font-mono whitespace-pre-wrap ${
                  showOriginal
                    ? 'bg-muted border'
                    : 'bg-green-500/10 border border-green-500/20 text-green-700 dark:text-green-400'
                }`}>
                  {showOriginal ? result.originalText : result.sanitizedText}
                </div>
              </div>
            )}

            {/* Success Message */}
            {result.success && (
              <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-green-700 dark:text-green-400">
                    Alle Sicherheitschecks bestanden
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Getestet: {result.guardrailsChecked.join(', ')}
                  </p>
                </div>
              </div>
            )}

            {/* Blocked Message */}
            {result.blocked && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <XCircle className="h-5 w-5 text-red-500" />
                <div>
                  <p className="text-sm font-medium text-red-700 dark:text-red-400">
                    Anfrage wurde blockiert
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {result.violations.filter(v => v.action === 'blocked').length} kritische Verletzung(en) gefunden
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default SecurityTestPanel
