'use client'

import { Lightbulb, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface BestTimesSuggestionProps {
  platforms: string[]
  onTimeSelect: (time: string) => void
}

// Best posting times based on platform-specific best practices
const platformBestTimes: Record<
  string,
  { time: string; label: string; reason: string; engagement: 'high' | 'medium' }[]
> = {
  linkedin: [
    {
      time: '09:00',
      label: '09:00 Uhr',
      reason: 'Arbeitsbeginn - höchste Aktivität',
      engagement: 'high',
    },
    {
      time: '12:00',
      label: '12:00 Uhr',
      reason: 'Mittagspause - gute Reichweite',
      engagement: 'high',
    },
    {
      time: '17:00',
      label: '17:00 Uhr',
      reason: 'Feierabend - moderate Aktivität',
      engagement: 'medium',
    },
  ],
  twitter: [
    {
      time: '09:00',
      label: '09:00 Uhr',
      reason: 'Morgens - News & Updates',
      engagement: 'high',
    },
    {
      time: '12:00',
      label: '12:00 Uhr',
      reason: 'Mittagszeit - hohe Aktivität',
      engagement: 'high',
    },
    {
      time: '18:00',
      label: '18:00 Uhr',
      reason: 'Abends - Diskussionen',
      engagement: 'medium',
    },
  ],
  facebook: [
    {
      time: '13:00',
      label: '13:00 Uhr',
      reason: 'Nachmittags - beste Reichweite',
      engagement: 'high',
    },
    {
      time: '15:00',
      label: '15:00 Uhr',
      reason: 'Nachmittags - hohe Aktivität',
      engagement: 'high',
    },
    {
      time: '20:00',
      label: '20:00 Uhr',
      reason: 'Abends - Entspannungszeit',
      engagement: 'medium',
    },
  ],
  instagram: [
    {
      time: '11:00',
      label: '11:00 Uhr',
      reason: 'Vormittags - hohe Aktivität',
      engagement: 'high',
    },
    {
      time: '19:00',
      label: '19:00 Uhr',
      reason: 'Abends - beste Engagement-Rate',
      engagement: 'high',
    },
    {
      time: '21:00',
      label: '21:00 Uhr',
      reason: 'Späte Abende - gute Reichweite',
      engagement: 'medium',
    },
  ],
  threads: [
    {
      time: '10:00',
      label: '10:00 Uhr',
      reason: 'Vormittags - aktive Community',
      engagement: 'high',
    },
    {
      time: '14:00',
      label: '14:00 Uhr',
      reason: 'Nachmittags - Diskussionen',
      engagement: 'high',
    },
    {
      time: '19:00',
      label: '19:00 Uhr',
      reason: 'Abends - hohe Aktivität',
      engagement: 'medium',
    },
  ],
}

export function BestTimesSuggestion({ platforms, onTimeSelect }: BestTimesSuggestionProps) {
  // Get unique best times across all selected platforms
  const getBestTimes = () => {
    const timesMap = new Map<
      string,
      { time: string; label: string; platforms: string[]; engagement: 'high' | 'medium' }
    >()

    platforms.forEach((platform) => {
      const bestTimes = platformBestTimes[platform]
      if (!bestTimes) return

      bestTimes.forEach((timeData) => {
        const existing = timesMap.get(timeData.time)
        if (existing) {
          if (!existing.platforms.includes(platform)) {
            existing.platforms.push(platform)
          }
          // Upgrade engagement if this platform has higher engagement
          if (timeData.engagement === 'high' && existing.engagement === 'medium') {
            existing.engagement = 'high'
          }
        } else {
          timesMap.set(timeData.time, {
            time: timeData.time,
            label: timeData.label,
            platforms: [platform],
            engagement: timeData.engagement,
          })
        }
      })
    })

    // Sort by number of platforms (descending) and then by engagement
    return Array.from(timesMap.values()).sort((a, b) => {
      if (b.platforms.length !== a.platforms.length) {
        return b.platforms.length - a.platforms.length
      }
      if (a.engagement === 'high' && b.engagement === 'medium') return -1
      if (a.engagement === 'medium' && b.engagement === 'high') return 1
      return a.time.localeCompare(b.time)
    })
  }

  const bestTimes = getBestTimes()

  if (platforms.length === 0 || bestTimes.length === 0) {
    return null
  }

  const platformLabels: Record<string, string> = {
    linkedin: 'LinkedIn',
    twitter: 'X',
    facebook: 'Facebook',
    instagram: 'Instagram',
    threads: 'Threads',
  }

  return (
    <Card className="border-dashed bg-amber-50/50 dark:bg-amber-950/20">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-amber-600" />
          <CardTitle className="text-base">Empfohlene Zeiten</CardTitle>
        </div>
        <CardDescription>
          Basierend auf Best Practices für {platforms.map((p) => platformLabels[p]).join(', ')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {bestTimes.slice(0, 4).map((timeData) => (
          <div
            key={timeData.time}
            className="flex items-center justify-between p-3 rounded-lg bg-background border hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1">
              <div className="flex flex-col">
                <div className="font-medium text-sm">{timeData.label}</div>
                <div className="text-xs text-muted-foreground">
                  {timeData.platforms.length === platforms.length
                    ? 'Optimal für alle Plattformen'
                    : `Optimal für ${timeData.platforms.length} ${
                        timeData.platforms.length === 1 ? 'Plattform' : 'Plattformen'
                      }`}
                </div>
              </div>
              <div className="flex gap-1">
                {timeData.engagement === 'high' && (
                  <Badge variant="success" className="gap-1">
                    <TrendingUp className="h-3 w-3" />
                    Hoch
                  </Badge>
                )}
                {timeData.platforms.length === platforms.length && (
                  <Badge variant="secondary">Alle</Badge>
                )}
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onTimeSelect(timeData.time)}
            >
              Wählen
            </Button>
          </div>
        ))}

        <div className="text-xs text-muted-foreground pt-2 border-t">
          <p className="flex items-center gap-1">
            <Lightbulb className="h-3 w-3" />
            Tipp: Zeiten mit hohem Engagement führen zu besserer Reichweite und Interaktion
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
