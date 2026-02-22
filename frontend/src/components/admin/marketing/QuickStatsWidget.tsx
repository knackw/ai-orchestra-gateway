'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, FileText, Search, TrendingUp, LucideIcon } from 'lucide-react'

interface Stat {
  title: string
  value: string
  change: string
  trend: 'up' | 'down' | 'neutral'
  icon: LucideIcon
  description: string
}

export function QuickStatsWidget() {
  // In einer echten Anwendung würden diese Daten von einer API kommen
  const stats: Stat[] = [
    {
      title: 'Besucher heute',
      value: '2,847',
      change: '+12.5%',
      trend: 'up' as const,
      icon: Users,
      description: 'vs. gestern',
    },
    {
      title: 'Geplante Posts',
      value: '12',
      change: '3 heute',
      trend: 'neutral' as const,
      icon: FileText,
      description: 'Social Media',
    },
    {
      title: 'SEO Health Score',
      value: '85/100',
      change: '+5',
      trend: 'up' as const,
      icon: Search,
      description: 'Optimierungsgrad',
    },
    {
      title: 'Engagement Rate',
      value: '4.2%',
      change: '+0.8%',
      trend: 'up' as const,
      icon: TrendingUp,
      description: '7-Tage Durchschnitt',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center space-x-2 text-xs">
                <span
                  className={
                    stat.trend === 'up'
                      ? 'text-green-600'
                      : stat.trend === 'down'
                        ? 'text-red-600'
                        : 'text-muted-foreground'
                  }
                >
                  {stat.change}
                </span>
                <span className="text-muted-foreground">{stat.description}</span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
