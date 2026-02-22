'use client'

import { Badge } from '@/components/ui/badge'
import { SocialPost } from '@/lib/actions/admin/social'
import { cn } from '@/lib/utils'

type PostStatus = SocialPost['status']

interface PostStatusBadgeProps {
  status: PostStatus
  className?: string
}

const statusConfig: Record<PostStatus, { label: string; className: string }> = {
  draft: {
    label: 'Entwurf',
    className: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100',
  },
  pending_approval: {
    label: 'Warte auf Freigabe',
    className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
  },
  rejected: {
    label: 'Abgelehnt',
    className: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100',
  },
  scheduled: {
    label: 'Geplant',
    className: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100',
  },
  published: {
    label: 'Veröffentlicht',
    className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
  },
  failed: {
    label: 'Fehlgeschlagen',
    className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
  },
}

export function PostStatusBadge({ status, className }: PostStatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <Badge className={cn(config.className, className)}>
      {config.label}
    </Badge>
  )
}
