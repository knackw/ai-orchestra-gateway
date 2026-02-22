'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  CheckCircle2,
  XCircle,
  Clock,
  FileEdit,
  Calendar,
  Send,
  AlertCircle,
  Trash2,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { de } from 'date-fns/locale'

interface ApprovalHistoryEntry {
  id: string
  action: string
  changed_by: string | null
  changes: Record<string, unknown>
  comment: string | null
  created_at: string
}

interface ApprovalHistoryProps {
  entries: ApprovalHistoryEntry[]
}

export function ApprovalHistory({ entries }: ApprovalHistoryProps) {
  const getActionConfig = (action: string) => {
    switch (action) {
      case 'created':
        return {
          label: 'Erstellt',
          icon: <FileEdit className="h-4 w-4" />,
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
        }
      case 'edited':
        return {
          label: 'Bearbeitet',
          icon: <FileEdit className="h-4 w-4" />,
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
        }
      case 'submitted_for_approval':
        return {
          label: 'Zur Genehmigung eingereicht',
          icon: <Send className="h-4 w-4" />,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
        }
      case 'approved':
        return {
          label: 'Genehmigt',
          icon: <CheckCircle2 className="h-4 w-4" />,
          color: 'text-green-600',
          bgColor: 'bg-green-100',
        }
      case 'rejected':
        return {
          label: 'Abgelehnt',
          icon: <XCircle className="h-4 w-4" />,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
        }
      case 'scheduled':
        return {
          label: 'Geplant',
          icon: <Calendar className="h-4 w-4" />,
          color: 'text-purple-600',
          bgColor: 'bg-purple-100',
        }
      case 'rescheduled':
        return {
          label: 'Neu geplant',
          icon: <Calendar className="h-4 w-4" />,
          color: 'text-purple-600',
          bgColor: 'bg-purple-100',
        }
      case 'published':
        return {
          label: 'Veröffentlicht',
          icon: <CheckCircle2 className="h-4 w-4" />,
          color: 'text-green-600',
          bgColor: 'bg-green-100',
        }
      case 'failed':
        return {
          label: 'Fehlgeschlagen',
          icon: <AlertCircle className="h-4 w-4" />,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
        }
      case 'deleted':
        return {
          label: 'Gelöscht',
          icon: <Trash2 className="h-4 w-4" />,
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
        }
      case 'cancelled':
        return {
          label: 'Abgebrochen',
          icon: <XCircle className="h-4 w-4" />,
          color: 'text-orange-600',
          bgColor: 'bg-orange-100',
        }
      default:
        return {
          label: action,
          icon: <Clock className="h-4 w-4" />,
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
        }
    }
  }

  const formatChanges = (changes: Record<string, unknown>) => {
    const entries = Object.entries(changes).filter(([key]) => {
      // Filter out technical fields
      return !['old_status', 'new_status'].includes(key)
    })

    if (entries.length === 0) return null

    return (
      <div className="mt-2 text-xs text-muted-foreground space-y-1">
        {entries.map(([key, value]) => {
          // Format specific changes
          if (key === 'content_changed' && value === true) {
            return <div key={key}>• Inhalt wurde geändert</div>
          }
          if (key === 'platforms_changed' && value === true) {
            return <div key={key}>• Plattformen wurden geändert</div>
          }
          if (key === 'old_scheduled_at' || key === 'new_scheduled_at') {
            return null // Handle these together
          }
          return (
            <div key={key}>
              • {key}: {String(value)}
            </div>
          )
        })}
        {Boolean(changes.old_scheduled_at) && Boolean(changes.new_scheduled_at) && (
          <div>• Zeitpunkt wurde geändert</div>
        )}
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Verlauf</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">Kein Verlauf vorhanden</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Verlauf</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {entries.map((entry, index) => {
              const config = getActionConfig(entry.action)
              return (
                <div key={entry.id} className="relative">
                  {/* Timeline connector */}
                  {index < entries.length - 1 && (
                    <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-border" />
                  )}

                  {/* Entry */}
                  <div className="flex gap-3">
                    {/* Icon */}
                    <div
                      className={`flex-shrink-0 w-8 h-8 rounded-full ${config.bgColor} flex items-center justify-center relative z-10`}
                    >
                      <span className={config.color}>{config.icon}</span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 pt-0.5 pb-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="text-xs">
                              {config.label}
                            </Badge>
                            {entry.changed_by && (
                              <span className="text-xs text-muted-foreground">
                                von {entry.changed_by}
                              </span>
                            )}
                          </div>

                          {entry.comment && (
                            <div className="mt-2 p-2 bg-muted rounded-md text-sm">
                              <span className="font-semibold text-xs">Kommentar:</span>
                              <p className="mt-1 text-muted-foreground italic">{entry.comment}</p>
                            </div>
                          )}

                          {formatChanges(entry.changes)}
                        </div>

                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(new Date(entry.created_at), {
                            addSuffix: true,
                            locale: de,
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
