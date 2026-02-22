'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { type SocialPost } from '@/lib/actions/admin/social'

interface ApprovalDialogProps {
  post: SocialPost | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onApprove: (postId: string, comment?: string) => Promise<void>
  onReject: (postId: string, comment: string) => Promise<void>
}

export function ApprovalDialog({
  post,
  open,
  onOpenChange,
  onApprove,
  onReject,
}: ApprovalDialogProps) {
  const [action, setAction] = useState<'approve' | 'reject' | null>(null)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleClose = () => {
    setAction(null)
    setComment('')
    onOpenChange(false)
  }

  const handleSubmit = async () => {
    if (!post) return

    // Bei Ablehnung ist ein Kommentar Pflicht
    if (action === 'reject' && !comment.trim()) {
      toast.error('Bitte geben Sie einen Grund für die Ablehnung an')
      return
    }

    setIsSubmitting(true)
    try {
      if (action === 'approve') {
        await onApprove(post.id, comment.trim() || undefined)
        toast.success('Post wurde genehmigt')
      } else if (action === 'reject') {
        await onReject(post.id, comment.trim())
        toast.success('Post wurde abgelehnt')
      }
      handleClose()
    } catch (error) {
      toast.error('Fehler beim Verarbeiten der Genehmigung')
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'facebook':
        return 'bg-blue-100 text-blue-800'
      case 'linkedin':
        return 'bg-sky-100 text-sky-800'
      case 'x':
        return 'bg-gray-100 text-gray-800'
      case 'instagram':
        return 'bg-pink-100 text-pink-800'
      case 'threads':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (!post) return null

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {action === null && 'Post Genehmigung'}
            {action === 'approve' && 'Post genehmigen?'}
            {action === 'reject' && 'Post ablehnen?'}
          </DialogTitle>
          <DialogDescription>
            {action === null && 'Prüfen Sie den Post und entscheiden Sie über die Veröffentlichung'}
            {action === 'approve' &&
              'Der Post wird zur Veröffentlichung freigegeben und kann dann geplant werden.'}
            {action === 'reject' &&
              'Der Post wird abgelehnt und geht zurück in den Entwurfsstatus.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Post Preview */}
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground">Inhalt</Label>
              <div className="mt-1 p-3 bg-muted rounded-md whitespace-pre-wrap text-sm">
                {post.content}
              </div>
            </div>

            {post.media_urls && post.media_urls.length > 0 && (
              <div>
                <Label className="text-xs text-muted-foreground">Medien</Label>
                <div className="mt-1 flex flex-wrap gap-2">
                  {post.media_urls.map((url, index) => (
                    <div
                      key={index}
                      className="relative w-20 h-20 bg-muted rounded-md overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Media ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <Label className="text-xs text-muted-foreground">Plattform</Label>
              <div className="mt-1 flex flex-wrap gap-2">
                <Badge variant="secondary" className={getPlatformColor(post.platform)}>
                  {post.platform.charAt(0).toUpperCase() + post.platform.slice(1)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Action Selection */}
          {action === null ? (
            <div className="grid grid-cols-2 gap-3 pt-4">
              <Button
                onClick={() => setAction('approve')}
                className="h-20 flex flex-col gap-2"
                variant="outline"
              >
                <CheckCircle2 className="h-6 w-6 text-green-600" />
                <span>Genehmigen</span>
              </Button>
              <Button
                onClick={() => setAction('reject')}
                className="h-20 flex flex-col gap-2"
                variant="outline"
              >
                <XCircle className="h-6 w-6 text-red-600" />
                <span>Ablehnen</span>
              </Button>
            </div>
          ) : (
            <>
              {/* Comment Input */}
              <div className="space-y-2">
                <Label htmlFor="comment">
                  {action === 'reject' ? 'Grund für Ablehnung *' : 'Kommentar (optional)'}
                </Label>
                <Textarea
                  id="comment"
                  placeholder={
                    action === 'reject'
                      ? 'Bitte geben Sie einen Grund für die Ablehnung an...'
                      : 'Optional: Fügen Sie einen Kommentar hinzu...'
                  }
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
                {action === 'reject' && (
                  <p className="text-xs text-muted-foreground flex items-start gap-1">
                    <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                    <span>
                      Der Ersteller wird über die Ablehnung und den Grund per E-Mail benachrichtigt.
                    </span>
                  </p>
                )}
              </div>

              {/* Warning for Rejection */}
              {action === 'reject' && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <div className="flex gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-red-900">Achtung</p>
                      <p className="text-xs text-red-800">
                        Der Post wird abgelehnt und zurück in den Entwurfsstatus versetzt. Der
                        Ersteller muss ihn überarbeiten und erneut zur Genehmigung einreichen.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          {action === null ? (
            <Button variant="outline" onClick={handleClose}>
              Schließen
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => setAction(null)} disabled={isSubmitting}>
                Zurück
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || (action === 'reject' && !comment.trim())}
                variant={action === 'reject' ? 'destructive' : 'default'}
              >
                {isSubmitting ? 'Wird verarbeitet...' : action === 'approve' ? 'Genehmigen' : 'Ablehnen'}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
