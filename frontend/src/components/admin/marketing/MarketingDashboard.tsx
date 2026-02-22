'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { QuickStatsWidget } from './QuickStatsWidget'
import { RecentActivityFeed } from './RecentActivityFeed'
import { Plus, BarChart3, Search } from 'lucide-react'
import Link from 'next/link'

export function MarketingDashboard() {
  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <QuickStatsWidget />

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Schnellzugriffe</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/admin/marketing/social/posts">
              <Button className="w-full h-20 flex-col space-y-2" variant="outline">
                <Plus className="h-5 w-5" />
                <span>Neuer Social Post</span>
              </Button>
            </Link>
            <Link href="/admin/marketing/analytics">
              <Button className="w-full h-20 flex-col space-y-2" variant="outline">
                <BarChart3 className="h-5 w-5" />
                <span>Analytics ansehen</span>
              </Button>
            </Link>
            <Link href="/admin/marketing/seo">
              <Button className="w-full h-20 flex-col space-y-2" variant="outline">
                <Search className="h-5 w-5" />
                <span>SEO prüfen</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <RecentActivityFeed />

      {/* Marketing Overview Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Social Media Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Geplante Posts</span>
                <span className="text-2xl font-bold">12</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Veröffentlicht (7 Tage)</span>
                <span className="text-2xl font-bold">8</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Engagement Rate</span>
                <span className="text-2xl font-bold">4.2%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SEO Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Health Score</span>
                <span className="text-2xl font-bold text-green-600">85/100</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Optimierte Seiten</span>
                <span className="text-2xl font-bold">24/30</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Kritische Fehler</span>
                <span className="text-2xl font-bold text-red-600">2</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
