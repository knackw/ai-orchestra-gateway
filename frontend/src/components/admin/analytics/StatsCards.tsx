'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Eye, TrendingDown, TrendingUp, Activity } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: React.ReactNode
  description?: string
}

function StatCard({ title, value, change, changeLabel, icon, description }: StatCardProps) {
  const isPositive = change !== undefined && change >= 0
  const showChange = change !== undefined && change !== 0

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="h-4 w-4 text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {showChange && (
          <p className={cn(
            'text-xs flex items-center gap-1',
            isPositive ? 'text-green-600' : 'text-red-600'
          )}>
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {isPositive ? '+' : ''}{change?.toFixed(1)}%
            {changeLabel && <span className="text-muted-foreground ml-1">{changeLabel}</span>}
          </p>
        )}
        {description && !showChange && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  )
}

interface StatsCardsProps {
  visitorsToday: number
  pageviewsToday: number
  bounceRate: number
  avgSessionDuration: number
  visitorsChange: number
  pageviewsChange: number
  activeVisitorsNow: number
}

export function StatsCards({
  visitorsToday,
  pageviewsToday,
  bounceRate,
  // avgSessionDuration is available but not currently displayed
  avgSessionDuration: _avgSessionDuration,
  visitorsChange,
  pageviewsChange,
  activeVisitorsNow,
}: StatsCardsProps) {
  // Suppress unused variable warning - available for future use
  void _avgSessionDuration

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Besucher heute"
        value={visitorsToday.toLocaleString('de-DE')}
        change={visitorsChange}
        changeLabel="vs. gestern"
        icon={<Users className="h-4 w-4" />}
      />
      <StatCard
        title="Seitenaufrufe heute"
        value={pageviewsToday.toLocaleString('de-DE')}
        change={pageviewsChange}
        changeLabel="vs. gestern"
        icon={<Eye className="h-4 w-4" />}
      />
      <StatCard
        title="Absprungrate"
        value={`${bounceRate.toFixed(1)}%`}
        icon={<TrendingDown className="h-4 w-4" />}
        description="Besucher mit nur 1 Seite"
      />
      <Card className="border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Live Besucher</CardTitle>
          <Activity className="h-4 w-4 text-green-600 animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{activeVisitorsNow}</div>
          <p className="text-xs text-muted-foreground">Aktiv in den letzten 5 Min.</p>
        </CardContent>
      </Card>
    </div>
  )
}
