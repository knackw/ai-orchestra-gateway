'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Play,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Shield,
  ArrowRight,
} from 'lucide-react'
import { ProxyTestResult } from '@/lib/actions/dashboard/proxy-config'

interface ProxyTestPanelProps {
  onTest: (text: string) => Promise<ProxyTestResult>
  disabled?: boolean
}

const EXAMPLE_TEXTS = [
  {
    label: 'PII-Beispiel',
    text: 'Hallo, ich bin Max Mustermann. Meine E-Mail ist max@beispiel.de und meine IBAN ist DE89370400440532013000. Bitte rufen Sie mich an unter +49 171 1234567.',
  },
  {
    label: 'Kreditkarte',
    text: 'Bitte belasten Sie meine Karte 4111 1111 1111 1111 mit dem Betrag.',
  },
  {
    label: 'Ohne PII',
    text: 'Erklare mir bitte den Unterschied zwischen REST und GraphQL APIs.',
  },
]

export function ProxyTestPanel({ onTest, disabled }: ProxyTestPanelProps) {
  const [testText, setTestText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ProxyTestResult | null>(null)

  const handleTest = async () => {
    if (!testText.trim()) return

    setLoading(true)
    setResult(null)

    try {
      const testResult = await onTest(testText)
      setResult(testResult)
    } catch (error) {
      setResult({
        success: false,
        piiDetected: [],
        anonymizedText: '',
        error: error instanceof Error ? error.message : 'Unbekannter Fehler',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Play className="h-5 w-5 text-orange-500" />
          <CardTitle className="text-base">Test-Anfrage</CardTitle>
        </div>
        <CardDescription>
          Testen Sie den Privacy Shield mit Beispieltext
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Examples */}
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_TEXTS.map((example) => (
            <Button
              key={example.label}
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => setTestText(example.text)}
              disabled={disabled || loading}
            >
              {example.label}
            </Button>
          ))}
        </div>

        {/* Test Input */}
        <Textarea
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          placeholder="Geben Sie hier Ihren Test-Text ein..."
          rows={4}
          disabled={disabled || loading}
          className="text-sm"
        />

        {/* Test Button */}
        <Button
          onClick={handleTest}
          disabled={disabled || loading || !testText.trim()}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Teste...
            </>
          ) : (
            <>
              <Play className="mr-2 h-4 w-4" />
              Test senden
            </>
          )}
        </Button>

        {/* Results */}
        {result && (
          <div className="space-y-3 pt-2">
            {/* Status */}
            <div className="flex items-center gap-2">
              {result.success ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-red-500" />
              )}
              <span className="font-medium">
                {result.success ? 'Test erfolgreich' : 'Test fehlgeschlagen'}
              </span>
            </div>

            {/* PII Detections */}
            {result.piiDetected.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-green-500" />
                  <span className="font-medium">
                    {result.piiDetected.length} PII-Element(e) gefunden:
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.piiDetected.map((detection, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="text-xs font-mono"
                    >
                      {detection.type}: {detection.value.slice(0, 20)}
                      {detection.value.length > 20 ? '...' : ''}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {result.piiDetected.length === 0 && result.success && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-4 w-4" />
                <span>Keine sensiblen Daten erkannt</span>
              </div>
            )}

            {/* Anonymized Text */}
            {result.anonymizedText && result.piiDetected.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <ArrowRight className="h-4 w-4" />
                  <span className="font-medium">Anonymisierter Text:</span>
                </div>
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                  <p className="text-sm text-green-700 dark:text-green-400 font-mono whitespace-pre-wrap">
                    {result.anonymizedText}
                  </p>
                </div>
              </div>
            )}

            {/* Metrics */}
            {result.tokens && (
              <div className="flex gap-4 text-xs text-muted-foreground pt-2 border-t">
                <span>
                  Tokens: {result.tokens.input} in / {result.tokens.output} out
                </span>
                {result.credits && (
                  <span>Credits: {result.credits.toFixed(4)}</span>
                )}
              </div>
            )}

            {/* Error */}
            {result.error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {result.error}
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default ProxyTestPanel
