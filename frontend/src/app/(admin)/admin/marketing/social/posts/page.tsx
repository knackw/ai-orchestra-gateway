import { getSocialPosts, getSocialAccounts, type PostFilters } from '@/lib/actions/admin/social'
import { PostsList } from '@/components/admin/social/PostsList'
import { AdminPageHeaderClient } from '@/components/admin/AdminPageHeaderClient'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Plus } from 'lucide-react'
import Link from 'next/link'
import { hasMarketingPermission } from '@/lib/actions/admin/marketing-permissions'

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; platform?: string }>
}) {
  const params = await searchParams
  const canView = await hasMarketingPermission('social_view')

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <h2 className="text-xl font-semibold">Keine Berechtigung</h2>
        <p className="text-muted-foreground text-center max-w-md">
          Sie haben keine Berechtigung, Social Posts anzuzeigen.
        </p>
      </div>
    )
  }

  // Get social accounts to check if any exist
  const accounts = await getSocialAccounts()

  // Get posts with filters
  const filters: PostFilters = {}
  if (params.status) {
    filters.status = params.status as PostFilters['status']
  }
  if (params.platform) {
    filters.platform = params.platform as PostFilters['platform']
  }

  const posts = await getSocialPosts(filters)

  // Calculate stats
  const stats = {
    total: posts.length,
    draft: posts.filter(p => p.status === 'draft').length,
    scheduled: posts.filter(p => p.status === 'scheduled').length,
    published: posts.filter(p => p.status === 'published').length,
    failed: posts.filter(p => p.status === 'failed').length,
  }

  return (
    <div className="space-y-6">
      <AdminPageHeaderClient
        title="Social Media Posts"
        description="Verwalten Sie Ihre Social Media Beiträge"
        helpPage="marketing-social-posts"
        icon={<FileText className="h-6 w-6" />}
        actions={
          accounts.length > 0 ? (
            <Link href="/admin/marketing/social/posts/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Neuer Post
              </Button>
            </Link>
          ) : undefined
        }
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Gesamt
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Entwürfe
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.draft}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Geplant
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.scheduled}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Veröffentlicht
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.published}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Fehlgeschlagen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
          </CardContent>
        </Card>
      </div>

      {accounts.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Noch keine Social Media Accounts</CardTitle>
            <CardDescription>
              Sie müssen zuerst Social Media Accounts verbinden, bevor Sie Posts erstellen können.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/admin/marketing/social">
              <Button>
                Accounts verbinden
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Alle Posts</CardTitle>
            <CardDescription>
              Übersicht über alle Social Media Beiträge
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PostsList data={posts} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
