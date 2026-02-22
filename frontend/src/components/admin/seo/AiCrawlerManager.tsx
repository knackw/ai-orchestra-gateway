'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Bot, Info, Settings2, ShieldCheck, ShieldX, ExternalLink } from 'lucide-react'
import { type AiCrawler, toggleAiCrawler, updateAiCrawler } from '@/lib/actions/admin/seo'
import { toast } from 'sonner'

interface AiCrawlerManagerProps {
  crawlers: AiCrawler[]
  canEdit: boolean
}

export function AiCrawlerManager({ crawlers, canEdit }: AiCrawlerManagerProps) {
  const router = useRouter()
  const [isUpdating, setIsUpdating] = useState<string | null>(null)
  const [editDialog, setEditDialog] = useState<{ open: boolean; crawler: AiCrawler | null }>({
    open: false,
    crawler: null,
  })
  const [editForm, setEditForm] = useState({
    crawl_delay: 0,
    allow_paths: '',
    disallow_paths: '',
  })

  const handleToggle = async (crawler: AiCrawler) => {
    if (!canEdit) return

    setIsUpdating(crawler.id)
    try {
      await toggleAiCrawler(crawler.id, !crawler.is_allowed)
      toast.success(
        crawler.is_allowed
          ? `${crawler.crawler_name} blockiert`
          : `${crawler.crawler_name} erlaubt`
      )
      router.refresh()
    } catch (error) {
      toast.error('Fehler beim Aktualisieren')
      console.error(error)
    } finally {
      setIsUpdating(null)
    }
  }

  const handleOpenEdit = (crawler: AiCrawler) => {
    setEditForm({
      crawl_delay: crawler.crawl_delay,
      allow_paths: (crawler.allow_paths || []).join('\n'),
      disallow_paths: (crawler.disallow_paths || []).join('\n'),
    })
    setEditDialog({ open: true, crawler })
  }

  const handleSaveEdit = async () => {
    if (!editDialog.crawler) return

    setIsUpdating(editDialog.crawler.id)
    try {
      await updateAiCrawler(editDialog.crawler.id, {
        crawl_delay: editForm.crawl_delay,
        allow_paths: editForm.allow_paths
          .split('\n')
          .map((p) => p.trim())
          .filter(Boolean),
        disallow_paths: editForm.disallow_paths
          .split('\n')
          .map((p) => p.trim())
          .filter(Boolean),
      })
      toast.success('Crawler-Einstellungen gespeichert')
      setEditDialog({ open: false, crawler: null })
      router.refresh()
    } catch (error) {
      toast.error('Fehler beim Speichern')
      console.error(error)
    } finally {
      setIsUpdating(null)
    }
  }

  const getCompanyInfo = (company: string | null) => {
    const info: Record<string, { color: string; url: string }> = {
      OpenAI: { color: 'bg-emerald-100 text-emerald-800', url: 'https://openai.com' },
      Anthropic: { color: 'bg-orange-100 text-orange-800', url: 'https://anthropic.com' },
      Google: { color: 'bg-blue-100 text-blue-800', url: 'https://google.com' },
      Meta: { color: 'bg-indigo-100 text-indigo-800', url: 'https://meta.com' },
      'Perplexity AI': { color: 'bg-purple-100 text-purple-800', url: 'https://perplexity.ai' },
      ByteDance: { color: 'bg-pink-100 text-pink-800', url: 'https://bytedance.com' },
      Cohere: { color: 'bg-cyan-100 text-cyan-800', url: 'https://cohere.com' },
      Apple: { color: 'bg-gray-100 text-gray-800', url: 'https://apple.com' },
      'Common Crawl': { color: 'bg-yellow-100 text-yellow-800', url: 'https://commoncrawl.org' },
    }
    return info[company || ''] || { color: 'bg-gray-100 text-gray-800', url: '' }
  }

  const allowedCount = crawlers.filter((c) => c.is_allowed).length
  const blockedCount = crawlers.filter((c) => !c.is_allowed).length

  return (
    <>
      <div className="space-y-4">
        {/* Summary */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-green-600" />
            <span className="text-muted-foreground">
              {allowedCount} erlaubt
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldX className="h-4 w-4 text-red-600" />
            <span className="text-muted-foreground">
              {blockedCount} blockiert
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Crawler</TableHead>
                <TableHead>Unternehmen</TableHead>
                <TableHead>User-Agent</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {crawlers.map((crawler) => {
                const companyInfo = getCompanyInfo(crawler.company)
                return (
                  <TableRow key={crawler.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Bot className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{crawler.crawler_name}</span>
                        {crawler.description && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="h-3 w-3 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-xs">{crawler.description}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {crawler.company && (
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className={companyInfo.color}>
                            {crawler.company}
                          </Badge>
                          {companyInfo.url && (
                            <a
                              href={companyInfo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-muted-foreground hover:text-foreground"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <code className="text-xs bg-muted px-1 py-0.5 rounded">
                        {crawler.user_agent}
                      </code>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Switch
                          checked={crawler.is_allowed}
                          onCheckedChange={() => handleToggle(crawler)}
                          disabled={!canEdit || isUpdating === crawler.id}
                        />
                        <Badge variant={crawler.is_allowed ? 'default' : 'destructive'}>
                          {crawler.is_allowed ? 'Erlaubt' : 'Blockiert'}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEdit(crawler)}
                        disabled={!canEdit}
                      >
                        <Settings2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>

        {/* Info */}
        <div className="rounded-lg border bg-blue-50 dark:bg-blue-950 p-4 text-sm">
          <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
            Über AI Crawler
          </h4>
          <p className="text-blue-700 dark:text-blue-300">
            AI-Crawler sammeln Inhalte für das Training von KI-Modellen. Sie können hier
            steuern, welche KI-Unternehmen Ihre Inhalte crawlen dürfen. Die Einstellungen
            werden in der robots.txt reflektiert.
          </p>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialog.open} onOpenChange={(open) => setEditDialog({ open, crawler: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editDialog.crawler?.crawler_name} konfigurieren
            </DialogTitle>
            <DialogDescription>
              Erweiterte Einstellungen für diesen AI-Crawler
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="crawl_delay">Crawl-Delay (Sekunden)</Label>
              <Input
                id="crawl_delay"
                type="number"
                min={0}
                value={editForm.crawl_delay}
                onChange={(e) =>
                  setEditForm({ ...editForm, crawl_delay: parseInt(e.target.value) || 0 })
                }
              />
              <p className="text-xs text-muted-foreground">
                Wartezeit zwischen Anfragen (0 = keine Verzögerung)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="allow_paths">Erlaubte Pfade</Label>
              <Textarea
                id="allow_paths"
                value={editForm.allow_paths}
                onChange={(e) => setEditForm({ ...editForm, allow_paths: e.target.value })}
                placeholder="/&#10;/blog/"
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                Ein Pfad pro Zeile (z.B. / für alle)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="disallow_paths">Blockierte Pfade</Label>
              <Textarea
                id="disallow_paths"
                value={editForm.disallow_paths}
                onChange={(e) => setEditForm({ ...editForm, disallow_paths: e.target.value })}
                placeholder="/api/&#10;/admin/"
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                Ein Pfad pro Zeile
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog({ open: false, crawler: null })}>
              Abbrechen
            </Button>
            <Button onClick={handleSaveEdit} disabled={isUpdating === editDialog.crawler?.id}>
              {isUpdating === editDialog.crawler?.id ? 'Speichern...' : 'Speichern'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
