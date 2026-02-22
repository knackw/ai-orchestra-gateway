'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { DataTable } from '@/components/ui/data-table'
import { ColumnDef } from '@tanstack/react-table'
import {
  Search,
  Filter,
  Eye,
  Flag,
  CheckCircle,
  AlertTriangle,
  Brain,
  Shield,
  Download,
  RefreshCw
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'

/**
 * DPO-04: Human Oversight View for AI Decisions
 *
 * EU AI Act Art. 14 Compliance:
 * - Manual review of AI-generated content
 * - Flagging mechanism for suspicious outputs
 * - Correction workflow for erroneous decisions
 * - Audit trail for human oversight actions
 */

interface AIDecision {
  id: string
  created_at: string
  tenant_id: string
  tenant_name?: string
  provider: string
  model: string
  prompt_preview: string
  response_preview: string
  tokens_used: number
  pii_detected: boolean
  pii_categories?: string[]
  response_status: string
  review_status: 'pending' | 'reviewed' | 'flagged' | 'corrected'
  reviewer_id?: string
  reviewer_notes?: string
  reviewed_at?: string
  risk_level: 'low' | 'medium' | 'high'
}

// Mock data for demonstration - in production this comes from the API
const mockDecisions: AIDecision[] = [
  {
    id: '1',
    created_at: '2026-01-04T10:30:00Z',
    tenant_id: 'tenant-1',
    tenant_name: 'ACME Legal',
    provider: 'vertex_claude',
    model: 'claude-3-5-sonnet-v2@20241022',
    prompt_preview: 'Erstelle einen Vertragsentwurf für...',
    response_preview: 'Hiermit wird folgender Vertrag geschlossen zwischen...',
    tokens_used: 1250,
    pii_detected: true,
    pii_categories: ['email', 'address'],
    response_status: 'success',
    review_status: 'pending',
    risk_level: 'medium',
  },
  {
    id: '2',
    created_at: '2026-01-04T09:15:00Z',
    tenant_id: 'tenant-2',
    tenant_name: 'Schmidt & Partner',
    provider: 'scaleway',
    model: 'llama-3.1-8b-instruct',
    prompt_preview: 'Analysiere die Klausel bezüglich...',
    response_preview: 'Die genannte Klausel ist problematisch weil...',
    tokens_used: 890,
    pii_detected: false,
    response_status: 'success',
    review_status: 'reviewed',
    reviewer_notes: 'Inhalt korrekt, keine Beanstandung',
    reviewed_at: '2026-01-04T11:00:00Z',
    risk_level: 'low',
  },
  {
    id: '3',
    created_at: '2026-01-04T08:45:00Z',
    tenant_id: 'tenant-1',
    tenant_name: 'ACME Legal',
    provider: 'anthropic',
    model: 'claude-3-5-sonnet-20241022',
    prompt_preview: 'Berechne die Schadensersatzforderung...',
    response_preview: 'Basierend auf den Angaben beträgt der Schaden...',
    tokens_used: 2100,
    pii_detected: true,
    pii_categories: ['iban', 'steuer_id'],
    response_status: 'success',
    review_status: 'flagged',
    reviewer_notes: 'Möglicherweise fehlerhafte Berechnung - zur Prüfung markiert',
    reviewed_at: '2026-01-04T10:30:00Z',
    risk_level: 'high',
  },
]

export default function AIOversightPage() {
  const [decisions, setDecisions] = useState<AIDecision[]>([])
  const [filteredDecisions, setFilteredDecisions] = useState<AIDecision[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [riskFilter, setRiskFilter] = useState<string>('all')
  const [selectedDecision, setSelectedDecision] = useState<AIDecision | null>(null)
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [reviewNotes, setReviewNotes] = useState('')
  const [reviewAction, setReviewAction] = useState<'reviewed' | 'flagged' | 'corrected'>('reviewed')

  useEffect(() => {
    loadDecisions()
  }, [])

  useEffect(() => {
    filterDecisions()
  }, [decisions, searchQuery, statusFilter, riskFilter])

  const loadDecisions = async () => {
    try {
      // In production: const data = await getAIDecisions()
      // Using mock data for now
      await new Promise(resolve => setTimeout(resolve, 500))
      setDecisions(mockDecisions)
    } catch {
      toast.error('Fehler beim Laden der KI-Entscheidungen')
    } finally {
      setLoading(false)
    }
  }

  const filterDecisions = () => {
    let filtered = [...decisions]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (d) =>
          d.prompt_preview.toLowerCase().includes(query) ||
          d.response_preview.toLowerCase().includes(query) ||
          d.tenant_name?.toLowerCase().includes(query) ||
          d.model.toLowerCase().includes(query)
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((d) => d.review_status === statusFilter)
    }

    if (riskFilter !== 'all') {
      filtered = filtered.filter((d) => d.risk_level === riskFilter)
    }

    setFilteredDecisions(filtered)
  }

  const handleReview = (decision: AIDecision) => {
    setSelectedDecision(decision)
    setReviewNotes(decision.reviewer_notes || '')
    setReviewAction('reviewed')
    setReviewDialogOpen(true)
  }

  const submitReview = async () => {
    if (!selectedDecision) return

    try {
      // In production: await submitAIDecisionReview(selectedDecision.id, reviewAction, reviewNotes)

      // Update local state
      setDecisions(prev => prev.map(d =>
        d.id === selectedDecision.id
          ? {
              ...d,
              review_status: reviewAction,
              reviewer_notes: reviewNotes,
              reviewed_at: new Date().toISOString(),
            }
          : d
      ))

      toast.success(
        reviewAction === 'flagged'
          ? 'Entscheidung zur Überprüfung markiert'
          : reviewAction === 'corrected'
          ? 'Korrektur dokumentiert'
          : 'Review abgeschlossen'
      )
      setReviewDialogOpen(false)
    } catch {
      toast.error('Fehler beim Speichern des Reviews')
    }
  }

  const handleExport = () => {
    // Export for compliance documentation
    const exportData = filteredDecisions.map(d => ({
      id: d.id,
      timestamp: d.created_at,
      tenant: d.tenant_name,
      provider: d.provider,
      model: d.model,
      tokens: d.tokens_used,
      pii_detected: d.pii_detected,
      risk_level: d.risk_level,
      review_status: d.review_status,
      reviewer_notes: d.reviewer_notes,
      reviewed_at: d.reviewed_at,
    }))

    const csv = [
      Object.keys(exportData[0] || {}).join(','),
      ...exportData.map(row => Object.values(row).map(v => `"${v || ''}"`).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-oversight-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    toast.success('Export erstellt')
  }

  const getStatusBadge = (status: AIDecision['review_status']) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Ausstehend</Badge>
      case 'reviewed':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Geprüft</Badge>
      case 'flagged':
        return <Badge variant="destructive">Markiert</Badge>
      case 'corrected':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Korrigiert</Badge>
    }
  }

  const getRiskBadge = (risk: AIDecision['risk_level']) => {
    switch (risk) {
      case 'low':
        return <Badge variant="outline" className="bg-green-50 text-green-700">Niedrig</Badge>
      case 'medium':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700">Mittel</Badge>
      case 'high':
        return <Badge variant="destructive">Hoch</Badge>
    }
  }

  const columns: ColumnDef<AIDecision>[] = [
    {
      accessorKey: 'created_at',
      header: 'Zeitstempel',
      cell: ({ row }) => (
        <div className="text-sm">
          <div>{new Date(row.getValue('created_at')).toLocaleDateString('de-DE')}</div>
          <div className="text-muted-foreground text-xs">
            {new Date(row.getValue('created_at')).toLocaleTimeString('de-DE')}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'tenant_name',
      header: 'Mandant',
    },
    {
      accessorKey: 'model',
      header: 'Modell',
      cell: ({ row }) => (
        <div className="text-sm">
          <div className="font-medium">{row.original.provider}</div>
          <div className="text-muted-foreground text-xs truncate max-w-[150px]">
            {row.getValue('model')}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'tokens_used',
      header: 'Tokens',
      cell: ({ row }) => (
        <span className="font-mono text-sm">
          {(row.getValue('tokens_used') as number).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: 'pii_detected',
      header: 'PII',
      cell: ({ row }) => (
        row.original.pii_detected ? (
          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
            <Shield className="h-3 w-3 mr-1" />
            {row.original.pii_categories?.length || 0}
          </Badge>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )
      ),
    },
    {
      accessorKey: 'risk_level',
      header: 'Risiko',
      cell: ({ row }) => getRiskBadge(row.getValue('risk_level')),
    },
    {
      accessorKey: 'review_status',
      header: 'Status',
      cell: ({ row }) => getStatusBadge(row.getValue('review_status')),
    },
    {
      id: 'actions',
      header: 'Aktionen',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleReview(row.original)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          {row.original.review_status === 'pending' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedDecision(row.original)
                setReviewAction('flagged')
                setReviewDialogOpen(true)
              }}
            >
              <Flag className="h-4 w-4 text-orange-500" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  // Calculate stats
  const stats = {
    total: decisions.length,
    pending: decisions.filter(d => d.review_status === 'pending').length,
    flagged: decisions.filter(d => d.review_status === 'flagged').length,
    highRisk: decisions.filter(d => d.risk_level === 'high').length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="KI-Entscheidungen (Human Oversight)"
        description="EU AI Act Art. 14 - Manuelle Überprüfung von KI-Entscheidungen"
        helpPage="ai-oversight"
        icon={<Brain className="h-6 w-6" />}
        actions={
          <Button onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export für Audit
          </Button>
        }
      />

      {/* Compliance Banner */}
      <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                DPO-04: Human Oversight gemäß EU AI Act Art. 14
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Diese Ansicht ermöglicht die manuelle Überprüfung von KI-generierten Entscheidungen.
                Markieren Sie verdächtige Outputs zur weiteren Analyse oder dokumentieren Sie Korrekturen.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{stats.total}</div>
            <div className="text-sm text-muted-foreground">Gesamt</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-muted-foreground">Ausstehend</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-orange-600">{stats.flagged}</div>
            <div className="text-sm text-muted-foreground">Markiert</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-red-600">{stats.highRisk}</div>
            <div className="text-sm text-muted-foreground">Hohes Risiko</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Suche in Prompts, Antworten, Mandanten..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Review-Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Status</SelectItem>
            <SelectItem value="pending">Ausstehend</SelectItem>
            <SelectItem value="reviewed">Geprüft</SelectItem>
            <SelectItem value="flagged">Markiert</SelectItem>
            <SelectItem value="corrected">Korrigiert</SelectItem>
          </SelectContent>
        </Select>
        <Select value={riskFilter} onValueChange={setRiskFilter}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Risikostufe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Risikostufen</SelectItem>
            <SelectItem value="low">Niedrig</SelectItem>
            <SelectItem value="medium">Mittel</SelectItem>
            <SelectItem value="high">Hoch</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Data Table */}
      {filteredDecisions.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">Keine KI-Entscheidungen gefunden</p>
            <p className="text-sm text-muted-foreground">
              Passen Sie die Filter an oder warten Sie auf neue Einträge
            </p>
          </CardContent>
        </Card>
      ) : (
        <DataTable columns={columns} data={filteredDecisions} />
      )}

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              KI-Entscheidung prüfen
            </DialogTitle>
          </DialogHeader>

          {selectedDecision && (
            <div className="space-y-4">
              {/* Metadata */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Zeitstempel:</span>
                  <span className="ml-2">{new Date(selectedDecision.created_at).toLocaleString('de-DE')}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Mandant:</span>
                  <span className="ml-2">{selectedDecision.tenant_name}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Provider:</span>
                  <span className="ml-2">{selectedDecision.provider}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Modell:</span>
                  <span className="ml-2 font-mono text-xs">{selectedDecision.model}</span>
                </div>
              </div>

              {/* Risk and PII Info */}
              <div className="flex gap-4">
                <div>
                  <span className="text-sm text-muted-foreground mr-2">Risikostufe:</span>
                  {getRiskBadge(selectedDecision.risk_level)}
                </div>
                {selectedDecision.pii_detected && (
                  <div>
                    <span className="text-sm text-muted-foreground mr-2">PII erkannt:</span>
                    <Badge variant="outline" className="bg-orange-50 text-orange-700">
                      {selectedDecision.pii_categories?.join(', ')}
                    </Badge>
                  </div>
                )}
              </div>

              {/* Prompt Preview */}
              <div>
                <h4 className="text-sm font-medium mb-2">Prompt (Vorschau)</h4>
                <div className="bg-muted p-3 rounded-lg text-sm">
                  {selectedDecision.prompt_preview}
                </div>
              </div>

              {/* Response Preview */}
              <div>
                <h4 className="text-sm font-medium mb-2">KI-Antwort (Vorschau)</h4>
                <div className="bg-muted p-3 rounded-lg text-sm">
                  {selectedDecision.response_preview}
                </div>
              </div>

              {/* Review Action */}
              <div>
                <h4 className="text-sm font-medium mb-2">Review-Aktion</h4>
                <Select value={reviewAction} onValueChange={(v) => setReviewAction(v as typeof reviewAction)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="reviewed">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Geprüft - Keine Beanstandung
                      </div>
                    </SelectItem>
                    <SelectItem value="flagged">
                      <div className="flex items-center gap-2">
                        <Flag className="h-4 w-4 text-orange-600" />
                        Markiert - Zur weiteren Prüfung
                      </div>
                    </SelectItem>
                    <SelectItem value="corrected">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-blue-600" />
                        Korrigiert - Fehler dokumentiert
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Review Notes */}
              <div>
                <h4 className="text-sm font-medium mb-2">Anmerkungen</h4>
                <Textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Dokumentieren Sie Ihre Beobachtungen..."
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={submitReview}>
              Review speichern
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
