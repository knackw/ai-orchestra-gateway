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
import { Card, CardContent } from '@/components/ui/card'
import { Eye, CheckCircle2, XCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { de } from 'date-fns/locale'
import { ApprovalStatusBadge } from './ApprovalStatusBadge'
import { type SocialPost } from '@/lib/actions/admin/social'

interface ApprovalQueueProps {
  posts: SocialPost[]
  canApprove: boolean
  onView: (post: SocialPost) => void
  onApprove: (post: SocialPost) => void
  onReject: (post: SocialPost) => void
}

export function ApprovalQueue({
  posts,
  canApprove,
  onView,
  onApprove,
  onReject,
}: ApprovalQueueProps) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [hoveredRow, setHoveredRow] = useState<string | null>(null)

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

  if (posts.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-lg">Keine Posts zur Genehmigung</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Aktuell gibt es keine Posts, die auf Ihre Genehmigung warten.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Post</TableHead>
            <TableHead className="w-40">Plattformen</TableHead>
            <TableHead className="w-32">Status</TableHead>
            <TableHead className="w-32">Ersteller</TableHead>
            <TableHead className="w-32">Erstellt</TableHead>
            <TableHead className="w-48 text-right">Aktionen</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.map((post) => (
            <TableRow
              key={post.id}
              onMouseEnter={() => setHoveredRow(post.id)}
              onMouseLeave={() => setHoveredRow(null)}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => onView(post)}
            >
              <TableCell>
                <div className="space-y-1 max-w-md">
                  <div className="text-sm text-muted-foreground line-clamp-2">
                    {post.content}
                  </div>
                  {post.media_urls && post.media_urls.length > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {post.media_urls.length} Medien
                      </Badge>
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  <Badge
                    variant="secondary"
                    className={`text-xs ${getPlatformColor(post.platform)}`}
                  >
                    {post.platform}
                  </Badge>
                </div>
              </TableCell>
              <TableCell>
                <ApprovalStatusBadge
                  status={post.approval_status as 'pending_approval' | 'approved' | 'rejected' | null}
                  approvedBy={post.approved_by}
                  approvalComment={post.approval_comment}
                  approvalAt={post.approved_at}
                />
              </TableCell>
              <TableCell>
                <div className="text-sm">{post.created_by}</div>
              </TableCell>
              <TableCell>
                <div className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(post.created_at), {
                    addSuffix: true,
                    locale: de,
                  })}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onView(post)
                    }}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Ansehen
                  </Button>
                  {canApprove && post.approval_status === 'pending' && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-green-600 hover:text-green-700 hover:bg-green-50"
                        onClick={(e) => {
                          e.stopPropagation()
                          onApprove(post)
                        }}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={(e) => {
                          e.stopPropagation()
                          onReject(post)
                        }}
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
