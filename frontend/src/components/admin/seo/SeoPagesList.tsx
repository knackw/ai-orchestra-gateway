'use client'

import { useState } from 'react'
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
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
  MoreHorizontal,
  Pencil,
  Trash2,
  Map,
  Eye,
  ExternalLink,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import { type SeoPage, deleteSeoPage } from '@/lib/actions/admin/seo'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface SeoPagesListProps {
  pages: SeoPage[]
  onEdit: (page: SeoPage) => void
  canEdit: boolean
}

export function SeoPagesList({ pages, onEdit, canEdit }: SeoPagesListProps) {
  const router = useRouter()
  const [selectedPages, setSelectedPages] = useState<string[]>([])
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; page: SeoPage | null }>({
    open: false,
    page: null,
  })
  const [isDeleting, setIsDeleting] = useState(false)

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPages(pages.map((p) => p.id))
    } else {
      setSelectedPages([])
    }
  }

  const handleSelectPage = (pageId: string, checked: boolean) => {
    if (checked) {
      setSelectedPages([...selectedPages, pageId])
    } else {
      setSelectedPages(selectedPages.filter((id) => id !== pageId))
    }
  }

  const handleDelete = async () => {
    if (!deleteDialog.page) return

    setIsDeleting(true)
    try {
      await deleteSeoPage(deleteDialog.page.id)
      toast.success('Seite erfolgreich gelöscht')
      router.refresh()
    } catch (error) {
      toast.error('Fehler beim Löschen der Seite')
      console.error(error)
    } finally {
      setIsDeleting(false)
      setDeleteDialog({ open: false, page: null })
    }
  }

  const getRobotsColor = (robots: string) => {
    if (robots.includes('noindex')) return 'destructive'
    if (robots.includes('nofollow')) return 'secondary'
    return 'default'
  }

  const getPriorityColor = (priority: number) => {
    if (priority >= 0.8) return 'text-green-600'
    if (priority >= 0.5) return 'text-yellow-600'
    return 'text-gray-500'
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selectedPages.length === pages.length && pages.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Pfad</TableHead>
              <TableHead>Meta Title</TableHead>
              <TableHead className="w-24">Sitemap</TableHead>
              <TableHead className="w-20">Priorität</TableHead>
              <TableHead className="w-28">Robots</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Keine SEO-Seiten konfiguriert
                </TableCell>
              </TableRow>
            ) : (
              pages.map((page) => (
                <TableRow key={page.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedPages.includes(page.id)}
                      onCheckedChange={(checked) => handleSelectPage(page.id, !!checked)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <code className="text-sm bg-muted px-1 py-0.5 rounded">{page.path}</code>
                      <a
                        href={page.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    {page.is_auto_generated && (
                      <Badge variant="outline" className="mt-1 text-xs">
                        Auto-generiert
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs truncate">
                      {page.meta_title || (
                        <span className="text-muted-foreground italic">Nicht gesetzt</span>
                      )}
                    </div>
                    {page.meta_description && (
                      <div className="text-xs text-muted-foreground mt-1 max-w-xs truncate">
                        {page.meta_description}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {page.sitemap_include ? (
                      <div className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-xs">Enthalten</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <XCircle className="h-4 w-4" />
                        <span className="text-xs">Ausgeschlossen</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className={`font-mono text-sm ${getPriorityColor(page.sitemap_priority)}`}>
                      {page.sitemap_priority.toFixed(1)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getRobotsColor(page.robots)} className="text-xs">
                      {page.robots}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(page)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Bearbeiten
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => window.open(page.path, '_blank')}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Vorschau
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onEdit({ ...page, _tab: 'sitemap' } as SeoPage & { _tab: string })}
                        >
                          <Map className="h-4 w-4 mr-2" />
                          Sitemap-Einstellungen
                        </DropdownMenuItem>
                        {canEdit && !page.is_auto_generated && (
                          <DropdownMenuItem
                            onClick={() => setDeleteDialog({ open: true, page })}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Löschen
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, page: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Seite löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Möchten Sie die SEO-Einstellungen für{' '}
              <code className="bg-muted px-1 py-0.5 rounded">{deleteDialog.page?.path}</code>{' '}
              wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Löschen...' : 'Löschen'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
