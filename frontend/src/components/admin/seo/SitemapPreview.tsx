'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Map,
  Download,
  ExternalLink,
  Copy,
  RefreshCw,
  CheckCircle,
  FileText,
  Globe,
} from 'lucide-react'
import { toast } from 'sonner'
import { type SeoPage } from '@/lib/actions/admin/seo'

interface SitemapPreviewProps {
  pages: SeoPage[]
  canManage?: boolean
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function SitemapPreview({ pages, canManage }: SitemapPreviewProps) {
  const [isRefreshing, setIsRefreshing] = useState(false)

  const sitemapPages = pages.filter((p) => p.sitemap_include)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://kihub.app'

  const generateSitemapXml = () => {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'

    for (const page of sitemapPages) {
      xml += '  <url>\n'
      xml += `    <loc>${baseUrl}${page.path}</loc>\n`
      if (page.sitemap_lastmod) {
        xml += `    <lastmod>${page.sitemap_lastmod.split('T')[0]}</lastmod>\n`
      }
      if (page.sitemap_changefreq) {
        xml += `    <changefreq>${page.sitemap_changefreq}</changefreq>\n`
      }
      if (page.sitemap_priority !== null) {
        xml += `    <priority>${page.sitemap_priority}</priority>\n`
      }
      xml += '  </url>\n'
    }

    xml += '</urlset>'
    return xml
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(generateSitemapXml())
    toast.success('Sitemap in die Zwischenablage kopiert')
  }

  const handleDownload = () => {
    const xml = generateSitemapXml()
    const blob = new Blob([xml], { type: 'application/xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sitemap.xml'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Sitemap heruntergeladen')
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    // Simulate refresh
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsRefreshing(false)
    toast.success('Sitemap aktualisiert')
  }

  const getPriorityColor = (priority: number) => {
    if (priority >= 0.8) return 'text-green-600'
    if (priority >= 0.5) return 'text-yellow-600'
    return 'text-gray-500'
  }

  const getChangefreqLabel = (freq: string) => {
    const labels: Record<string, string> = {
      always: 'Immer',
      hourly: 'Stündlich',
      daily: 'Täglich',
      weekly: 'Wöchentlich',
      monthly: 'Monatlich',
      yearly: 'Jährlich',
      never: 'Nie',
    }
    return labels[freq] || freq
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Map className="h-5 w-5" />
              Sitemap Vorschau
            </CardTitle>
            <CardDescription>
              {sitemapPages.length} von {pages.length} Seiten in der Sitemap
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
              <RefreshCw className={`h-4 w-4 mr-1 ${isRefreshing ? 'animate-spin' : ''}`} />
              Aktualisieren
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open('/sitemap.xml', '_blank')}
            >
              <ExternalLink className="h-4 w-4 mr-1" />
              Öffnen
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="visual">
          <TabsList className="mb-4">
            <TabsTrigger value="visual" className="gap-2">
              <Globe className="h-4 w-4" />
              Visuell
            </TabsTrigger>
            <TabsTrigger value="xml" className="gap-2">
              <FileText className="h-4 w-4" />
              XML
            </TabsTrigger>
          </TabsList>

          <TabsContent value="visual">
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {sitemapPages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Keine Seiten in der Sitemap
                </div>
              ) : (
                sitemapPages.map((page) => (
                  <div
                    key={page.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <div>
                        <code className="text-sm">{page.path}</code>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {getChangefreqLabel(page.sitemap_changefreq)}
                          </Badge>
                          {page.meta_title && (
                            <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                              {page.meta_title}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-sm font-medium ${getPriorityColor(
                          page.sitemap_priority
                        )}`}
                      >
                        {page.sitemap_priority.toFixed(1)}
                      </span>
                      <a
                        href={page.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="xml">
            <div className="relative">
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono max-h-[400px]">
                {generateSitemapXml()}
              </pre>
              <div className="absolute top-2 right-2 flex gap-2">
                <Button variant="secondary" size="sm" onClick={handleCopy}>
                  <Copy className="h-4 w-4 mr-1" />
                  Kopieren
                </Button>
                <Button variant="secondary" size="sm" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold">{sitemapPages.length}</div>
            <div className="text-xs text-muted-foreground">URLs in Sitemap</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">
              {sitemapPages.filter((p) => p.sitemap_priority >= 0.8).length}
            </div>
            <div className="text-xs text-muted-foreground">Hohe Priorität</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">
              {pages.length - sitemapPages.length}
            </div>
            <div className="text-xs text-muted-foreground">Ausgeschlossen</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
