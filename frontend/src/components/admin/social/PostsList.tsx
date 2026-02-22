'use client'

import { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { MoreHorizontal, ArrowUpDown, Facebook, Linkedin, Twitter, Instagram, Youtube, Pencil, Trash2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DataTable } from '@/components/ui/data-table'
import { SocialPost, deleteSocialPost, publishPost } from '@/lib/actions/admin/social'
import { PostStatusBadge } from './PostStatusBadge'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

type Platform = SocialPost['platform']

interface PostsListProps {
  data: SocialPost[]
}

const platformIcons: Record<Platform, React.ElementType> = {
  facebook: Facebook,
  linkedin: Linkedin,
  x: Twitter,
  instagram: Instagram,
  youtube: Youtube,
}

const platformColors: Record<Platform, string> = {
  facebook: 'text-blue-600',
  linkedin: 'text-sky-600',
  x: 'text-gray-800',
  instagram: 'text-pink-600',
  youtube: 'text-red-600',
}

export function PostsList({ data }: PostsListProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [isPublishing, setIsPublishing] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Möchten Sie diesen Post wirklich löschen?')) return

    setIsDeleting(id)
    try {
      await deleteSocialPost(id)
      router.refresh()
    } catch (error) {
      console.error('Error deleting post:', error)
      alert('Fehler beim Löschen des Posts')
    } finally {
      setIsDeleting(null)
    }
  }

  const handlePublish = async (id: string) => {
    setIsPublishing(id)
    try {
      await publishPost(id)
      router.refresh()
    } catch (error) {
      console.error('Error publishing post:', error)
      alert('Fehler beim Veröffentlichen des Posts')
    } finally {
      setIsPublishing(null)
    }
  }

  const columns: ColumnDef<SocialPost>[] = [
    {
      accessorKey: 'content',
      header: 'Inhalt',
      cell: ({ row }) => {
        const content = row.getValue('content') as string
        const truncated = content.length > 100 ? content.substring(0, 100) + '...' : content
        return (
          <div className="max-w-md">
            <p className="text-sm">{truncated}</p>
          </div>
        )
      },
    },
    {
      accessorKey: 'platform',
      header: 'Plattform',
      cell: ({ row }) => {
        const platform = row.getValue('platform') as Platform
        const Icon = platformIcons[platform]
        return (
          <div className="flex items-center gap-2">
            <Icon className={cn('h-4 w-4', platformColors[platform])} />
            <span className="capitalize">{platform}</span>
          </div>
        )
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as SocialPost['status']
        return <PostStatusBadge status={status} />
      },
    },
    {
      accessorKey: 'scheduled_at',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Geplant für
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const scheduledAt = row.getValue('scheduled_at') as string | null
        if (!scheduledAt) return <span className="text-muted-foreground">-</span>
        const date = new Date(scheduledAt)
        return (
          <div className="text-sm">
            <div>{date.toLocaleDateString('de-DE')}</div>
            <div className="text-muted-foreground">{date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        )
      },
    },
    {
      accessorKey: 'published_at',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Veröffentlicht
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const publishedAt = row.getValue('published_at') as string | null
        if (!publishedAt) return <span className="text-muted-foreground">-</span>
        const date = new Date(publishedAt)
        return date.toLocaleDateString('de-DE')
      },
    },
    {
      accessorKey: 'created_at',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Erstellt
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const date = new Date(row.getValue('created_at'))
        return date.toLocaleDateString('de-DE')
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const post = row.original
        const canPublish = post.status === 'draft' || post.status === 'scheduled'
        const canEdit = post.status === 'draft'

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Menü öffnen</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Aktionen</DropdownMenuLabel>
              {canEdit && (
                <DropdownMenuItem onClick={() => router.push(`/admin/marketing/social/posts/${post.id}/edit`)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Bearbeiten
                </DropdownMenuItem>
              )}
              {canPublish && (
                <DropdownMenuItem
                  onClick={() => handlePublish(post.id)}
                  disabled={isPublishing === post.id}
                >
                  <Send className="h-4 w-4 mr-2" />
                  {isPublishing === post.id ? 'Wird veröffentlicht...' : 'Veröffentlichen'}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDelete(post.id)}
                className="text-red-600"
                disabled={isDeleting === post.id}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {isDeleting === post.id ? 'Wird gelöscht...' : 'Löschen'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="content"
      searchPlaceholder="Posts durchsuchen..."
    />
  )
}
