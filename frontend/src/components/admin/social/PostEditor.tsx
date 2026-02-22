'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { SocialPost, createSocialPost, updateSocialPost, schedulePost, publishPost } from '@/lib/actions/admin/social'
import { PlatformPreviews } from './PlatformPreview'
import { SocialAIAssistant, AIQuickActions } from './SocialAIAssistant'
import { Facebook, Linkedin, Twitter, Instagram, Youtube, Upload, Calendar, Save, Send } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'

type Platform = SocialPost['platform']

interface PostEditorProps {
  postId?: string
  initialContent?: string
  initialPlatform?: Platform
  initialMediaUrls?: string[]
  initialScheduledFor?: string
  accountId: string
}

const platformOptions: { value: Platform; label: string; icon: React.ElementType; color: string; limit: number }[] = [
  { value: 'facebook', label: 'Facebook', icon: Facebook, color: 'text-blue-600', limit: 63206 },
  { value: 'linkedin', label: 'LinkedIn', icon: Linkedin, color: 'text-sky-600', limit: 3000 },
  { value: 'x', label: 'X (Twitter)', icon: Twitter, color: 'text-gray-800', limit: 280 },
  { value: 'instagram', label: 'Instagram', icon: Instagram, color: 'text-pink-600', limit: 2200 },
  { value: 'youtube', label: 'YouTube', icon: Youtube, color: 'text-red-600', limit: 5000 },
]

export function PostEditor({
  postId,
  initialContent = '',
  initialPlatform = 'linkedin',
  initialMediaUrls = [],
  initialScheduledFor,
  accountId,
}: PostEditorProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [content, setContent] = useState(initialContent)
  const [platform, setPlatform] = useState<Platform>(initialPlatform)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mediaUrls, setMediaUrls] = useState<string[]>(initialMediaUrls)
  const [scheduledFor, setScheduledFor] = useState(initialScheduledFor || '')

  // Calculate character limit based on selected platform
  const platformOption = platformOptions.find(p => p.value === platform)
  const characterLimit = platformOption?.limit || 10000

  const charactersRemaining = characterLimit - content.length
  const isOverLimit = charactersRemaining < 0

  const handleSaveDraft = async () => {
    startTransition(async () => {
      try {
        if (postId) {
          await updateSocialPost(postId, {
            content,
            platform,
            media_urls: mediaUrls,
          })
        } else {
          await createSocialPost({
            account_id: accountId,
            platform,
            content,
            media_urls: mediaUrls,
          })
        }
        router.push(`/admin/marketing/social/posts`)
      } catch (error) {
        console.error('Error saving draft:', error)
      }
    })
  }

  const handleSchedule = async () => {
    if (!scheduledFor) return

    startTransition(async () => {
      try {
        if (postId) {
          await schedulePost(postId, scheduledFor)
        } else {
          const post = await createSocialPost({
            account_id: accountId,
            platform,
            content,
            media_urls: mediaUrls,
          })
          await schedulePost(post.id, scheduledFor)
        }
        router.push(`/admin/marketing/social/posts`)
      } catch (error) {
        console.error('Error scheduling post:', error)
      }
    })
  }

  const handlePublish = async () => {
    startTransition(async () => {
      try {
        if (postId) {
          await publishPost(postId)
        } else {
          const post = await createSocialPost({
            account_id: accountId,
            platform,
            content,
            media_urls: mediaUrls,
          })
          await publishPost(post.id)
        }
        router.push(`/admin/marketing/social/posts`)
      } catch (error) {
        console.error('Error publishing post:', error)
      }
    })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Editor */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Post-Inhalt</CardTitle>
            <CardDescription>
              Erstellen Sie Ihren Post-Text und wählen Sie die Plattformen aus
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Platform Selection */}
            <div className="space-y-2">
              <Label>Plattform</Label>
              <div className="grid grid-cols-2 gap-2">
                {platformOptions.map((option) => {
                  const Icon = option.icon
                  const isSelected = platform === option.value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPlatform(option.value)}
                      className={cn(
                        'flex items-center gap-2 p-3 rounded-lg border transition-colors text-left',
                        isSelected ? 'bg-primary/10 border-primary' : 'hover:bg-muted'
                      )}
                    >
                      <Icon className={cn('h-5 w-5', option.color)} />
                      <div className="flex-1">
                        <div className="font-medium text-sm">{option.label}</div>
                        <div className="text-xs text-muted-foreground">
                          max. {option.limit.toLocaleString()}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Content */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="content">Text</Label>
                <span className={cn(
                  'text-sm',
                  isOverLimit ? 'text-red-600 font-semibold' : 'text-muted-foreground'
                )}>
                  {charactersRemaining} Zeichen verbleibend
                </span>
              </div>
              <Textarea
                id="content"
                placeholder="Schreiben Sie Ihren Post-Text..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={10}
                className={cn(isOverLimit && 'border-red-500 focus-visible:ring-red-500')}
              />
              <div className="flex gap-2 flex-wrap">
                <SocialAIAssistant
                  content={content}
                  platform={platform}
                  onApply={(newContent) => setContent(newContent)}
                />
                <AIQuickActions
                  content={content}
                  platform={platform}
                  onApply={(newContent) => setContent(newContent)}
                />
              </div>
            </div>

            {/* Media Upload Placeholder */}
            <div className="space-y-2">
              <Label>Medien</Label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 transition-colors cursor-pointer">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Bilder oder Videos hochladen
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  (Coming Soon)
                </p>
              </div>
            </div>

            {/* Schedule */}
            <div className="space-y-2">
              <Label htmlFor="scheduled">Zeitplanung (Optional)</Label>
              <div className="flex gap-2">
                <Calendar className="h-10 w-10 text-muted-foreground" />
                <Input
                  id="scheduled"
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              disabled={isPending || !content.trim()}
            >
              <Save className="h-4 w-4 mr-2" />
              Entwurf speichern
            </Button>
            <div className="flex gap-2">
              {scheduledFor && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleSchedule}
                  disabled={isPending || !content.trim() || isOverLimit}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Planen
                </Button>
              )}
              <Button
                type="button"
                onClick={handlePublish}
                disabled={isPending || !content.trim() || isOverLimit}
              >
                <Send className="h-4 w-4 mr-2" />
                Jetzt veröffentlichen
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>

      {/* Preview */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Vorschau</CardTitle>
            <CardDescription>
              So wird Ihr Post auf der Plattform aussehen
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PlatformPreviews
              platforms={[platform]}
              content={content}
              hashtags={[]}
              mediaUrls={mediaUrls}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
