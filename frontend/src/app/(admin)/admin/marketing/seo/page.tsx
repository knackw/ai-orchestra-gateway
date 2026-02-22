import { Suspense } from 'react'
import { Search, Lock } from 'lucide-react'
import { AdminPageHeaderClient } from '@/components/admin/AdminPageHeaderClient'
import { hasMarketingPermission } from '@/lib/actions/admin/marketing-permissions'
import {
  getSeoPages,
  getAiCrawlers,
  getSeoSetting,
} from '@/lib/actions/admin/seo'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { SeoControlCenterClient } from './SeoControlCenterClient'

// Loading skeleton
function SeoSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full" />
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Data fetching component
async function SeoControlCenter() {
  const [pages, crawlers, robotsTxt, llmsTxt, canEdit, canEditRobots, canManageSitemap] =
    await Promise.all([
      getSeoPages(),
      getAiCrawlers(),
      getSeoSetting('robots_txt'),
      getSeoSetting('llms_txt'),
      hasMarketingPermission('seo_edit'),
      hasMarketingPermission('seo_robots_edit'),
      hasMarketingPermission('seo_sitemap_manage'),
    ])

  return (
    <SeoControlCenterClient
      pages={pages}
      crawlers={crawlers}
      robotsTxt={robotsTxt || ''}
      llmsTxt={llmsTxt || ''}
      canEdit={canEdit}
      canEditRobots={canEditRobots}
      canManageSitemap={canManageSitemap}
    />
  )
}

export default async function SEOCenterPage() {
  // Check permission server-side
  const canView = await hasMarketingPermission('seo_view')

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <Lock className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Keine Berechtigung</h2>
        <p className="text-muted-foreground text-center max-w-md">
          Sie haben keine Berechtigung, das SEO Control Center anzuzeigen.
          Bitte kontaktieren Sie einen Administrator.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AdminPageHeaderClient
        title="SEO Control Center"
        description="Sitemap, Meta-Tags, robots.txt und LLM SEO verwalten"
        helpPage="marketing-seo"
        icon={<Search className="h-6 w-6" />}
      />

      <Suspense fallback={<SeoSkeleton />}>
        <SeoControlCenter />
      </Suspense>
    </div>
  )
}
