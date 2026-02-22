'use client'

import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Clock, CheckCircle2, XCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { de } from 'date-fns/locale'

interface ApprovalStatusBadgeProps {
  status: 'pending_approval' | 'approved' | 'rejected' | null
  approvedBy?: string | null
  approvalComment?: string | null
  approvalAt?: string | null
}

export function ApprovalStatusBadge({
  status,
  approvedBy,
  approvalComment,
  approvalAt,
}: ApprovalStatusBadgeProps) {
  if (!status) return null

  const getStatusConfig = () => {
    switch (status) {
      case 'pending_approval':
        return {
          label: 'Wartet auf Genehmigung',
          variant: 'secondary' as const,
          className: 'bg-yellow-100 text-yellow-800 border-yellow-300',
          icon: <Clock className="h-3 w-3 mr-1" />,
        }
      case 'approved':
        return {
          label: 'Genehmigt',
          variant: 'secondary' as const,
          className: 'bg-green-100 text-green-800 border-green-300',
          icon: <CheckCircle2 className="h-3 w-3 mr-1" />,
        }
      case 'rejected':
        return {
          label: 'Abgelehnt',
          variant: 'destructive' as const,
          className: 'bg-red-100 text-red-800 border-red-300',
          icon: <XCircle className="h-3 w-3 mr-1" />,
        }
    }
  }

  const config = getStatusConfig()

  // Wenn keine Details vorhanden sind, zeige nur das Badge
  if (!approvedBy && !approvalComment && !approvalAt) {
    return (
      <Badge variant={config.variant} className={config.className}>
        {config.icon}
        {config.label}
      </Badge>
    )
  }

  // Mit Details zeige Tooltip
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={config.variant} className={`${config.className} cursor-help`}>
            {config.icon}
            {config.label}
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <div className="space-y-2 text-sm">
            {approvedBy && (
              <div>
                <span className="font-semibold">
                  {status === 'approved' ? 'Genehmigt von:' : 'Abgelehnt von:'}
                </span>{' '}
                {approvedBy}
              </div>
            )}
            {approvalAt && (
              <div className="text-muted-foreground text-xs">
                {formatDistanceToNow(new Date(approvalAt), {
                  addSuffix: true,
                  locale: de,
                })}
              </div>
            )}
            {approvalComment && (
              <div className="mt-2 pt-2 border-t border-border">
                <span className="font-semibold">Kommentar:</span>
                <div className="mt-1 text-muted-foreground italic">{approvalComment}</div>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
