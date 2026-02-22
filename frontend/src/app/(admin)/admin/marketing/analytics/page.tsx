import { Suspense } from 'react'
import { BarChart3, Lock } from 'lucide-react'
import { AdminPageHeaderClient } from '@/components/admin/AdminPageHeaderClient'
import {
  StatsCards,
  VisitorChart,
  TopPagesTable,
  TopReferrersTable,
  DeviceBreakdown,
  LiveVisitors,
  CountryMap,
  GoalConversions,
  ExportDialog,
} from '@/components/admin/analytics'
import { getWebsiteAnalyticsSummary } from '@/lib/actions/admin/website-analytics'
import { hasMarketingPermission } from '@/lib/actions/admin/marketing-permissions'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

// Loading skeleton component
function StatsCardsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-16 mb-1" />
            <Skeleton className="h-3 w-20" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function ChartSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-40 w-full" />
      </CardContent>
    </Card>
  )
}

// Stats section with real data
async function StatsSection() {
  const summary = await getWebsiteAnalyticsSummary()

  return (
    <StatsCards
      visitorsToday={summary.visitors_today}
      pageviewsToday={summary.pageviews_today}
      bounceRate={summary.bounce_rate_today}
      avgSessionDuration={summary.avg_session_duration_today}
      visitorsChange={summary.visitors_change_percent}
      pageviewsChange={summary.pageviews_change_percent}
      activeVisitorsNow={summary.active_visitors_now}
    />
  )
}

export default async function MarketingAnalyticsPage() {
  // Check permission server-side
  const canView = await hasMarketingPermission('analytics_view')

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <Lock className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Keine Berechtigung</h2>
        <p className="text-muted-foreground text-center max-w-md">
          Sie haben keine Berechtigung, die Website Analytics anzuzeigen.
          Bitte kontaktieren Sie einen Administrator.
        </p>
      </div>
    )
  }

  // Check export permission for conditionally showing export button
  const canExport = await hasMarketingPermission('analytics_export')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <AdminPageHeaderClient
          title="Website Analytics"
          description="Besucherstatistiken und Traffic-Analyse (DSGVO-konform, cookieless)"
          helpPage="marketing-analytics"
          icon={<BarChart3 className="h-6 w-6" />}
        />
        {canExport && <ExportDialog />}
      </div>

      {/* Stats Cards */}
      <Suspense fallback={<StatsCardsSkeleton />}>
        <StatsSection />
      </Suspense>

      {/* Main Chart */}
      <Suspense fallback={<ChartSkeleton />}>
        <VisitorChart />
      </Suspense>

      {/* Two Column Layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column */}
        <div className="space-y-6">
          <Suspense fallback={<ChartSkeleton />}>
            <TopPagesTable />
          </Suspense>

          <Suspense fallback={<ChartSkeleton />}>
            <TopReferrersTable />
          </Suspense>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <LiveVisitors refreshInterval={30000} />

          <Suspense fallback={<ChartSkeleton />}>
            <DeviceBreakdown />
          </Suspense>

          <Suspense fallback={<ChartSkeleton />}>
            <CountryMap />
          </Suspense>
        </div>
      </div>

      {/* Goals Section */}
      <Suspense fallback={<ChartSkeleton />}>
        <GoalConversions />
      </Suspense>

      {/* Info Box */}
      <div className="rounded-lg border bg-blue-50 dark:bg-blue-950 p-4 text-sm">
        <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
          DSGVO-konforme Analytics
        </h4>
        <ul className="list-disc list-inside text-blue-700 dark:text-blue-300 space-y-1">
          <li>Keine Cookies - keine Cookie-Banner erforderlich</li>
          <li>Keine IP-Adressen gespeichert</li>
          <li>Anonymisierte Session-IDs (tägliche Rotation)</li>
          <li>Keine personenbezogenen Daten</li>
          <li>100% Self-hosted auf Ihrem Server</li>
        </ul>
      </div>
    </div>
  )
}
