'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SocialPost } from '@/lib/actions/admin/social'
import { Facebook, Linkedin, Twitter, Instagram, Youtube } from 'lucide-react'
import { cn } from '@/lib/utils'

type Platform = SocialPost['platform']

interface PlatformPreviewProps {
  platform: Platform
  content: string
  hashtags?: string[]
  mediaUrls?: string[]
}

const platformConfig: Record<Platform, {
  name: string
  icon: React.ElementType
  color: string
  bgColor: string
}> = {
  facebook: {
    name: 'Facebook',
    icon: Facebook,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-950',
  },
  linkedin: {
    name: 'LinkedIn',
    icon: Linkedin,
    color: 'text-sky-600',
    bgColor: 'bg-sky-50 dark:bg-sky-950',
  },
  x: {
    name: 'X (Twitter)',
    icon: Twitter,
    color: 'text-gray-800 dark:text-gray-200',
    bgColor: 'bg-gray-50 dark:bg-gray-950',
  },
  instagram: {
    name: 'Instagram',
    icon: Instagram,
    color: 'text-pink-600',
    bgColor: 'bg-pink-50 dark:bg-pink-950',
  },
  youtube: {
    name: 'YouTube',
    icon: Youtube,
    color: 'text-red-600',
    bgColor: 'bg-red-50 dark:bg-red-950',
  },
}

export function PlatformPreview({ platform, content, hashtags = [], mediaUrls = [] }: PlatformPreviewProps) {
  const config = platformConfig[platform]
  const Icon = config.icon

  const fullContent = hashtags.length > 0
    ? `${content}\n\n${hashtags.join(' ')}`
    : content

  return (
    <Card className={cn('overflow-hidden', config.bgColor)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Icon className={cn('h-5 w-5', config.color)} />
          {config.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Post Preview */}
        <div className="bg-white dark:bg-gray-900 rounded-lg p-4 shadow-sm border">
          {/* User Header */}
          <div className="flex items-center gap-3 mb-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600" />
            <div>
              <div className="font-semibold text-sm">Ihr Unternehmensname</div>
              <div className="text-xs text-muted-foreground">Gerade eben</div>
            </div>
          </div>

          {/* Content */}
          <div className="text-sm whitespace-pre-wrap mb-3">
            {fullContent || (
              <span className="text-muted-foreground italic">
                Ihr Post-Text erscheint hier...
              </span>
            )}
          </div>

          {/* Media Preview */}
          {mediaUrls.length > 0 && (
            <div className={cn(
              'grid gap-2 mb-3',
              mediaUrls.length === 1 && 'grid-cols-1',
              mediaUrls.length === 2 && 'grid-cols-2',
              mediaUrls.length > 2 && 'grid-cols-2'
            )}>
              {mediaUrls.slice(0, 4).map((url, idx) => (
                <div
                  key={idx}
                  className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center"
                >
                  <span className="text-xs text-muted-foreground">Bild {idx + 1}</span>
                </div>
              ))}
            </div>
          )}

          {/* Engagement */}
          <div className="flex items-center gap-4 pt-3 border-t text-xs text-muted-foreground">
            <span>👍 Gefällt mir</span>
            <span>💬 Kommentieren</span>
            <span>↗️ Teilen</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface PlatformPreviewsProps {
  platforms: Platform[]
  content: string
  hashtags?: string[]
  mediaUrls?: string[]
}

export function PlatformPreviews({ platforms, content, hashtags, mediaUrls }: PlatformPreviewsProps) {
  if (platforms.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Wählen Sie mindestens eine Plattform aus, um eine Vorschau zu sehen.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {platforms.map((platform) => (
        <PlatformPreview
          key={platform}
          platform={platform}
          content={content}
          hashtags={hashtags}
          mediaUrls={mediaUrls}
        />
      ))}
    </div>
  )
}
