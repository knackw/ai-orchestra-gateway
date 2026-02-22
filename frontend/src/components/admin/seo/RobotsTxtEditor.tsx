'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Save,
  RotateCcw,
  ExternalLink,
  FileCode,
  Bot,
  AlertTriangle,
  CheckCircle,
  Copy,
} from 'lucide-react'
import { updateRobotsTxt, updateLlmsTxt } from '@/lib/actions/admin/seo'
import { toast } from 'sonner'

interface RobotsTxtEditorProps {
  robotsTxt: string
  llmsTxt: string
  canEdit: boolean
}

export function RobotsTxtEditor({ robotsTxt, llmsTxt, canEdit }: RobotsTxtEditorProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('robots')
  const [robotsContent, setRobotsContent] = useState(robotsTxt)
  const [llmsContent, setLlmsContent] = useState(llmsTxt)
  const [isSaving, setIsSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState(false)

  const handleRobotsChange = (value: string) => {
    setRobotsContent(value)
    setHasChanges(true)
  }

  const handleLlmsChange = (value: string) => {
    setLlmsContent(value)
    setHasChanges(true)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      if (activeTab === 'robots') {
        await updateRobotsTxt(robotsContent)
        toast.success('robots.txt gespeichert')
      } else {
        await updateLlmsTxt(llmsContent)
        toast.success('llms.txt gespeichert')
      }
      setHasChanges(false)
      router.refresh()
    } catch (error) {
      toast.error('Fehler beim Speichern')
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    if (activeTab === 'robots') {
      setRobotsContent(robotsTxt)
    } else {
      setLlmsContent(llmsTxt)
    }
    setHasChanges(false)
    setConfirmDialog(false)
  }

  const handleCopy = () => {
    const content = activeTab === 'robots' ? robotsContent : llmsContent
    navigator.clipboard.writeText(content)
    toast.success('In die Zwischenablage kopiert')
  }

  const validateRobotsTxt = (content: string) => {
    const warnings: string[] = []
    const errors: string[] = []

    // Check for common issues
    if (!content.includes('User-agent:')) {
      errors.push('Kein User-agent gefunden')
    }

    if (!content.includes('Sitemap:')) {
      warnings.push('Keine Sitemap-Referenz gefunden')
    }

    if (content.includes('Disallow: /') && content.includes('User-agent: *')) {
      const lines = content.split('\n')
      let inAllAgents = false
      for (const line of lines) {
        if (line.includes('User-agent: *')) inAllAgents = true
        if (inAllAgents && line.trim() === 'Disallow: /') {
          warnings.push('Warnung: Alle Crawler werden blockiert (Disallow: / unter User-agent: *)')
          break
        }
        if (line.includes('User-agent:') && !line.includes('*')) inAllAgents = false
      }
    }

    return { warnings, errors }
  }

  const validation = activeTab === 'robots' ? validateRobotsTxt(robotsContent) : { warnings: [], errors: [] }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileCode className="h-5 w-5" />
                Crawler-Konfigurationsdateien
              </CardTitle>
              <CardDescription>
                robots.txt und llms.txt für Suchmaschinen und AI-Crawler bearbeiten
              </CardDescription>
            </div>
            {hasChanges && (
              <Badge variant="secondary" className="animate-pulse">
                Ungespeicherte Änderungen
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex items-center justify-between mb-4">
              <TabsList>
                <TabsTrigger value="robots" className="gap-2">
                  <Bot className="h-4 w-4" />
                  robots.txt
                </TabsTrigger>
                <TabsTrigger value="llms" className="gap-2">
                  <FileCode className="h-4 w-4" />
                  llms.txt
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    window.open(
                      activeTab === 'robots' ? '/robots.txt' : '/llms.txt',
                      '_blank'
                    )
                  }
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Vorschau
                </Button>
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  <Copy className="h-4 w-4 mr-1" />
                  Kopieren
                </Button>
              </div>
            </div>

            <TabsContent value="robots" className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  value={robotsContent}
                  onChange={(e) => handleRobotsChange(e.target.value)}
                  disabled={!canEdit}
                  className="font-mono text-sm min-h-[400px]"
                  placeholder="# robots.txt"
                />

                {(validation.errors.length > 0 || validation.warnings.length > 0) && (
                  <div className="space-y-2">
                    {validation.errors.map((error, i) => (
                      <div
                        key={`error-${i}`}
                        className="flex items-center gap-2 text-sm text-destructive"
                      >
                        <AlertTriangle className="h-4 w-4" />
                        {error}
                      </div>
                    ))}
                    {validation.warnings.map((warning, i) => (
                      <div
                        key={`warning-${i}`}
                        className="flex items-center gap-2 text-sm text-yellow-600"
                      >
                        <AlertTriangle className="h-4 w-4" />
                        {warning}
                      </div>
                    ))}
                  </div>
                )}

                {validation.errors.length === 0 && validation.warnings.length === 0 && robotsContent && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    robots.txt ist gültig
                  </div>
                )}
              </div>

              <div className="rounded-lg border bg-muted/50 p-3 text-sm">
                <h4 className="font-medium mb-2">Häufig verwendete Direktiven:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>
                    <code className="bg-muted px-1 rounded">User-agent: *</code> - Gilt für alle
                    Crawler
                  </li>
                  <li>
                    <code className="bg-muted px-1 rounded">Disallow: /admin/</code> - Blockiert
                    Zugriff auf /admin/
                  </li>
                  <li>
                    <code className="bg-muted px-1 rounded">Allow: /</code> - Erlaubt Zugriff auf
                    alles
                  </li>
                  <li>
                    <code className="bg-muted px-1 rounded">Crawl-delay: 10</code> - 10 Sekunden
                    zwischen Anfragen
                  </li>
                  <li>
                    <code className="bg-muted px-1 rounded">Sitemap: https://...</code> - Sitemap
                    URL
                  </li>
                </ul>
              </div>
            </TabsContent>

            <TabsContent value="llms" className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  value={llmsContent}
                  onChange={(e) => handleLlmsChange(e.target.value)}
                  disabled={!canEdit}
                  className="font-mono text-sm min-h-[400px]"
                  placeholder="# llms.txt"
                />
              </div>

              <div className="rounded-lg border bg-blue-50 dark:bg-blue-950 p-3 text-sm">
                <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                  Was ist llms.txt?
                </h4>
                <p className="text-blue-700 dark:text-blue-300 mb-2">
                  llms.txt ist ein neuer Standard (ähnlich robots.txt), der Informationen für
                  KI-Assistenten und Sprachmodelle bereitstellt. Er hilft AI-Systemen, Ihre
                  Website besser zu verstehen.
                </p>
                <ul className="list-disc list-inside text-blue-700 dark:text-blue-300 space-y-1">
                  <li>Beschreibung Ihres Unternehmens/Produkts</li>
                  <li>Kontaktinformationen</li>
                  <li>Bevorzugte Zitierweise</li>
                  <li>Themen, die Ihre Website abdeckt</li>
                </ul>
              </div>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          {canEdit && (
            <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setConfirmDialog(true)}
                disabled={!hasChanges}
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                Zurücksetzen
              </Button>
              <Button onClick={handleSave} disabled={isSaving || !hasChanges}>
                <Save className="h-4 w-4 mr-1" />
                {isSaving ? 'Speichern...' : 'Speichern'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={confirmDialog} onOpenChange={setConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>
              Alle ungespeicherten Änderungen werden verworfen. Diese Aktion kann nicht
              rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset}>Verwerfen</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
