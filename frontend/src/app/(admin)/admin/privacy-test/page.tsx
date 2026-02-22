'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { testPrivacyShield, PIIDetectionResult } from '@/lib/actions/admin/privacy'
import { Shield, AlertTriangle, CheckCircle, Loader2, Copy, Hash, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { detectPIIClient, countPIIByType } from '@/lib/privacy-patterns'

export default function PrivacyTestPage() {
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PIIDetectionResult | null>(null)

  // Client-side PII detection for live preview
  const clientDetections = useMemo(() => {
    if (!inputText.trim()) return { detections: [], counts: { email: 0, phone: 0, iban: 0 } }
    const detections = detectPIIClient(inputText)
    const counts = countPIIByType(inputText)
    return { detections, counts }
  }, [inputText])

  const exampleTexts = {
    email: 'Kontaktieren Sie uns unter max.mustermann@example.com für weitere Informationen.',
    phone: 'Rufen Sie uns an unter +49 123 4567890 oder 0171 1234567.',
    iban: 'Überweisen Sie bitte an IBAN: DE89 3704 0044 0532 0130 00.',
    mixed: 'Herr Max Mustermann (max@example.com) hat von seinem Konto DE89370400440532013000 überwiesen. Tel: +49 30 12345678.',
  }

  const handleTest = async () => {
    if (!inputText.trim()) {
      toast.error('Bitte geben Sie einen Text ein')
      return
    }

    setLoading(true)
    try {
      const data = await testPrivacyShield(inputText)
      setResult(data)
      if (data.has_pii) {
        toast.warning(`${data.detections.length} PII-Erkennungen gefunden`)
      } else {
        toast.success('Keine PII erkannt')
      }
    } catch (error) {
      toast.error('Fehler beim Testen des Privacy Shield')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const loadExample = (key: keyof typeof exampleTexts) => {
    setInputText(exampleTexts[key])
    setResult(null)
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Privacy Shield Test Console"
        description="Testen Sie die PII-Erkennung und -Anonymisierung"
        helpPage="privacy-shield"
        icon={<Shield className="h-6 w-6" />}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle>Eingabe</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadExample('email')}
              >
                Email Beispiel
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadExample('phone')}
              >
                Telefon Beispiel
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadExample('iban')}
              >
                IBAN Beispiel
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadExample('mixed')}
              >
                Gemischt
              </Button>
            </div>

            <Textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Geben Sie hier einen Text ein, um ihn auf PII zu testen..."
              rows={12}
              className="font-mono text-sm"
            />

            {/* Live Preview - Client-side detection */}
            {inputText.trim() && (
              <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium">Live-Vorschau (Client-Side)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {clientDetections.counts.email > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {clientDetections.counts.email} Email(s)
                    </Badge>
                  )}
                  {clientDetections.counts.phone > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {clientDetections.counts.phone} Telefon
                    </Badge>
                  )}
                  {clientDetections.counts.iban > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {clientDetections.counts.iban} IBAN
                    </Badge>
                  )}
                  {clientDetections.detections.length === 0 && (
                    <Badge variant="secondary" className="text-xs">
                      Keine PII erkannt
                    </Badge>
                  )}
                </div>
                {clientDetections.detections.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Dies ist eine Vorab-Erkennung. Klicken Sie auf &quot;Testen&quot; für die vollständige Server-Validierung.
                  </p>
                )}
              </div>
            )}

            <Button
              onClick={handleTest}
              disabled={loading || !inputText.trim()}
              className="w-full"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Privacy Shield testen
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card>
          <CardHeader>
            <CardTitle>Ergebnisse</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result ? (
              <>
                {/* Request ID Badge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Request-ID:</span>
                    <code className="text-xs bg-muted px-2 py-0.5 rounded font-mono">
                      {result.request_id}
                    </code>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2"
                    onClick={() => {
                      navigator.clipboard.writeText(result.request_id)
                      toast.success('Request-ID kopiert')
                    }}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>

                {/* Status Alert */}
                <Alert variant={result.has_pii ? 'destructive' : 'default'}>
                  {result.has_pii ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  <AlertDescription>
                    {result.has_pii
                      ? `${result.detection_count || result.detections.length} PII-Erkennung(en) gefunden`
                      : 'Keine personenbezogenen Daten erkannt'}
                  </AlertDescription>
                </Alert>

                {/* Detections */}
                {result.detections.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Erkannte PII:</h4>
                    <div className="space-y-2">
                      {result.detections.map((detection, idx) => (
                        <Card key={idx} className="bg-muted">
                          <CardContent className="pt-4">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="destructive">
                                {detection.type}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                Position: {detection.position}
                              </span>
                            </div>
                            <code className="text-sm bg-background p-2 rounded block">
                              {detection.value}
                            </code>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sanitized Output */}
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Anonymisierter Text:</h4>
                  <Card className="bg-green-50 dark:bg-green-950">
                    <CardContent className="pt-4">
                      <pre className="text-sm whitespace-pre-wrap font-mono">
                        {result.sanitized_text}
                      </pre>
                    </CardContent>
                  </Card>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-96 text-muted-foreground">
                <div className="text-center">
                  <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Geben Sie Text ein und klicken Sie auf &quot;Testen&quot;</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Unterstützte PII-Typen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Badge>Email</Badge>
              <p className="text-xs text-muted-foreground mt-1">
                E-Mail-Adressen
              </p>
            </div>
            <div>
              <Badge>Telefon</Badge>
              <p className="text-xs text-muted-foreground mt-1">
                Telefonnummern (DE)
              </p>
            </div>
            <div>
              <Badge>IBAN</Badge>
              <p className="text-xs text-muted-foreground mt-1">
                Bankkontonummern
              </p>
            </div>
            <div>
              <Badge>Namen</Badge>
              <p className="text-xs text-muted-foreground mt-1">
                Personennamen (optional)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
