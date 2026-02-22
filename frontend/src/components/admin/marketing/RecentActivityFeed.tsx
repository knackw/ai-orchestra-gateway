'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, Search, BarChart3, Calendar, CheckCircle2, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Activity {
  id: string
  type: 'post' | 'seo' | 'analytics' | 'scheduled'
  title: string
  description: string
  timestamp: string
  status: 'completed' | 'pending' | 'scheduled'
  icon: React.ComponentType<{ className?: string }>
}

export function RecentActivityFeed() {
  // In einer echten Anwendung würden diese Daten von einer API kommen
  const activities: Activity[] = [
    {
      id: '1',
      type: 'post',
      title: 'Social Post veröffentlicht',
      description: 'LinkedIn: "Neue AI-Features verfügbar"',
      timestamp: 'vor 2 Stunden',
      status: 'completed',
      icon: FileText,
    },
    {
      id: '2',
      type: 'seo',
      title: 'SEO-Optimierung durchgeführt',
      description: 'Meta-Beschreibung für /features aktualisiert',
      timestamp: 'vor 3 Stunden',
      status: 'completed',
      icon: Search,
    },
    {
      id: '3',
      type: 'scheduled',
      title: 'Post geplant',
      description: 'Twitter: "Produktupdate Ankündigung" für morgen 10:00',
      timestamp: 'vor 4 Stunden',
      status: 'scheduled',
      icon: Calendar,
    },
    {
      id: '4',
      type: 'analytics',
      title: 'Analytics Bericht erstellt',
      description: 'Wöchentlicher Traffic-Bericht generiert',
      timestamp: 'vor 6 Stunden',
      status: 'completed',
      icon: BarChart3,
    },
    {
      id: '5',
      type: 'post',
      title: 'Social Post veröffentlicht',
      description: 'Facebook: "Kundenerfolgsgeschichte"',
      timestamp: 'vor 8 Stunden',
      status: 'completed',
      icon: FileText,
    },
    {
      id: '6',
      type: 'seo',
      title: 'Kritischer SEO-Fehler behoben',
      description: 'Doppelte Meta-Tags auf /pricing entfernt',
      timestamp: 'vor 1 Tag',
      status: 'completed',
      icon: Search,
    },
  ]

  const getStatusBadge = (status: Activity['status']) => {
    switch (status) {
      case 'completed':
        return (
          <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Abgeschlossen
          </Badge>
        )
      case 'pending':
        return (
          <Badge variant="default" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
            <Clock className="h-3 w-3 mr-1" />
            Ausstehend
          </Badge>
        )
      case 'scheduled':
        return (
          <Badge variant="default" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            <Calendar className="h-3 w-3 mr-1" />
            Geplant
          </Badge>
        )
    }
  }

  const getTypeColor = (type: Activity['type']) => {
    switch (type) {
      case 'post':
        return 'text-purple-600 dark:text-purple-400'
      case 'seo':
        return 'text-blue-600 dark:text-blue-400'
      case 'analytics':
        return 'text-green-600 dark:text-green-400'
      case 'scheduled':
        return 'text-orange-600 dark:text-orange-400'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Letzte Aktivitäten</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity, index) => {
            const Icon = activity.icon
            return (
              <div
                key={activity.id}
                className={cn(
                  'flex items-start space-x-4 pb-4',
                  index !== activities.length - 1 && 'border-b'
                )}
              >
                <div className={cn('rounded-full p-2 bg-muted', getTypeColor(activity.type))}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{activity.title}</p>
                    {getStatusBadge(activity.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
