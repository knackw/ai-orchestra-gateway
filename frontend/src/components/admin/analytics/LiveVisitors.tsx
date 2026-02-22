'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Activity, Monitor, Smartphone, Tablet, Globe } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getRealtimeVisitors, type RealtimeVisitor } from '@/lib/actions/admin/website-analytics'
import { cn } from '@/lib/utils'

interface LiveVisitorsProps {
  refreshInterval?: number // in milliseconds
}

const deviceIcons: Record<string, React.ReactNode> = {
  desktop: <Monitor className="h-3 w-3" />,
  mobile: <Smartphone className="h-3 w-3" />,
  tablet: <Tablet className="h-3 w-3" />,
}

// Country code to flag emoji
function getFlagEmoji(countryCode: string | null): string {
  if (!countryCode) return ''
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0))
  return String.fromCodePoint(...codePoints)
}

export function LiveVisitors({ refreshInterval = 30000 }: LiveVisitorsProps) {
  const [visitors, setVisitors] = useState<RealtimeVisitor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const loadVisitors = async () => {
    try {
      const data = await getRealtimeVisitors()
      setVisitors(data)
      setLastUpdated(new Date())
    } catch (error) {
      console.error('Failed to load realtime visitors:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadVisitors()

    // Set up polling
    const interval = setInterval(loadVisitors, refreshInterval)
    return () => clearInterval(interval)
  }, [refreshInterval])

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-green-500 animate-pulse" />
          Live Besucher
        </CardTitle>
        <Badge variant="outline" className="text-xs">
          {visitors.length} aktiv
        </Badge>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-40 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Laden...</div>
          </div>
        ) : visitors.length === 0 ? (
          <div className="h-40 flex items-center justify-center flex-col gap-2">
            <Globe className="h-8 w-8 text-muted-foreground" />
            <p className="text-muted-foreground text-sm">
              Momentan keine aktiven Besucher
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {visitors.map((visitor, index) => (
              <div
                key={`${visitor.session_id}-${index}`}
                className={cn(
                  'flex items-center justify-between p-2 rounded-lg',
                  'bg-secondary/50 hover:bg-secondary transition-colors'
                )}
              >
                <div className="flex items-center gap-3">
                  {/* Device icon */}
                  <div className="text-muted-foreground">
                    {deviceIcons[visitor.device_type || 'desktop'] || deviceIcons.desktop}
                  </div>

                  {/* Country flag */}
                  <span className="text-lg" title={visitor.country_code || 'Unbekannt'}>
                    {getFlagEmoji(visitor.country_code) || '🌍'}
                  </span>

                  {/* Current page */}
                  <div className="flex flex-col">
                    <span className="text-sm font-medium truncate max-w-[200px]">
                      {visitor.current_page_path}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(visitor.last_activity_at).toLocaleTimeString('de-DE', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                {/* Live indicator */}
                <div className="flex items-center gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Last updated indicator */}
        <div className="mt-4 text-xs text-muted-foreground text-center">
          Zuletzt aktualisiert: {lastUpdated.toLocaleTimeString('de-DE')}
        </div>
      </CardContent>
    </Card>
  )
}
