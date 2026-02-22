'use client'

import { Clock, Edit, Send, Trash2, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ScheduledPost {
  id: string
  title: string
  content: string
  platforms: string[]
  scheduledDate: Date
  status: 'scheduled' | 'published' | 'failed'
}

interface ScheduledPostCardProps {
  post: ScheduledPost
  compact?: boolean
  onEdit?: (postId: string) => void
  onPublishNow?: (postId: string) => void
  onCancel?: (postId: string) => void
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const platformIcons: Record<string, { icon: any; color: string; label: string }> = {
  linkedin: {
    icon: Linkedin,
    color: 'text-sky-600',
    label: 'LinkedIn',
  },
  twitter: {
    icon: Twitter,
    color: 'text-gray-700',
    label: 'X',
  },
  facebook: {
    icon: Facebook,
    color: 'text-blue-600',
    label: 'Facebook',
  },
  instagram: {
    icon: Instagram,
    color: 'text-pink-600',
    label: 'Instagram',
  },
  threads: {
    icon: Send,
    color: 'text-purple-600',
    label: 'Threads',
  },
}

export function ScheduledPostCard({
  post,
  compact = false,
  onEdit,
  onPublishNow,
  onCancel,
}: ScheduledPostCardProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('de-DE', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('de-DE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (compact) {
    return (
      <div
        className={cn(
          'p-2 rounded-md border bg-card text-xs space-y-1 hover:bg-accent/50 transition-colors cursor-pointer',
          post.status === 'scheduled' && 'border-blue-200 bg-blue-50/50',
          post.status === 'published' && 'border-green-200 bg-green-50/50',
          post.status === 'failed' && 'border-red-200 bg-red-50/50'
        )}
      >
        <div className="flex items-start justify-between gap-1">
          <div className="font-medium truncate flex-1">{post.title}</div>
          <Clock className="h-3 w-3 text-muted-foreground shrink-0" />
        </div>
        <div className="text-muted-foreground">{formatTime(post.scheduledDate)}</div>
        <div className="flex gap-1">
          {post.platforms.map((platform) => {
            const platformData = platformIcons[platform]
            if (!platformData) return null
            const Icon = platformData.icon
            return (
              <div
                key={platform}
                className={cn('w-4 h-4', platformData.color)}
                title={platformData.label}
              >
                <Icon className="w-full h-full" />
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-1">
              <h3 className="font-semibold text-base">{post.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {post.content}
              </p>
            </div>
            <Badge
              variant={
                post.status === 'scheduled'
                  ? 'secondary'
                  : post.status === 'published'
                  ? 'success'
                  : 'destructive'
              }
            >
              {post.status === 'scheduled' && 'Geplant'}
              {post.status === 'published' && 'Veröffentlicht'}
              {post.status === 'failed' && 'Fehler'}
            </Badge>
          </div>

          {/* Metadata */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>
                {formatDate(post.scheduledDate)} um{' '}
                {formatTime(post.scheduledDate)}
              </span>
            </div>
          </div>

          {/* Platforms */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Plattformen:</span>
            <div className="flex gap-2">
              {post.platforms.map((platform) => {
                const platformData = platformIcons[platform]
                if (!platformData) return null
                const Icon = platformData.icon
                return (
                  <div
                    key={platform}
                    className={cn(
                      'flex items-center gap-1 px-2 py-1 rounded-md bg-muted',
                      platformData.color
                    )}
                    title={platformData.label}
                  >
                    <Icon className="h-3 w-3" />
                    <span className="text-xs">{platformData.label}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Actions */}
          {post.status === 'scheduled' && (
            <div className="flex gap-2 pt-2 border-t">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onEdit?.(post.id)}
                className="gap-2"
              >
                <Edit className="h-3 w-3" />
                Bearbeiten
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onPublishNow?.(post.id)}
                className="gap-2"
              >
                <Send className="h-3 w-3" />
                Jetzt veröffentlichen
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onCancel?.(post.id)}
                className="gap-2 text-destructive hover:bg-destructive hover:text-destructive-foreground ml-auto"
              >
                <Trash2 className="h-3 w-3" />
                Abbrechen
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
