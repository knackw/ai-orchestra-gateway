'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Monitor, Smartphone, Tablet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getDeviceBreakdown, type DeviceBreakdown as DeviceBreakdownType } from '@/lib/actions/admin/website-analytics'
import { cn } from '@/lib/utils'

interface DeviceBreakdownProps {
  initialData?: DeviceBreakdownType
}

const deviceIcons: Record<string, React.ReactNode> = {
  desktop: <Monitor className="h-8 w-8" />,
  mobile: <Smartphone className="h-8 w-8" />,
  tablet: <Tablet className="h-8 w-8" />,
}

const deviceLabels: Record<string, string> = {
  desktop: 'Desktop',
  mobile: 'Mobile',
  tablet: 'Tablet',
}

const deviceColors: Record<string, string> = {
  desktop: 'bg-blue-500',
  mobile: 'bg-green-500',
  tablet: 'bg-purple-500',
}

export function DeviceBreakdown({ initialData }: DeviceBreakdownProps) {
  const [data, setData] = useState<DeviceBreakdownType | null>(initialData || null)
  const [isLoading, setIsLoading] = useState(!initialData)

  useEffect(() => {
    async function loadData() {
      if (initialData) return
      setIsLoading(true)
      try {
        const breakdown = await getDeviceBreakdown(7)
        setData(breakdown)
      } catch (error) {
        console.error('Failed to load device breakdown:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [initialData])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Geräte</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-32 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Laden...</div>
          </div>
        ) : !data || data.breakdown.length === 0 ? (
          <div className="h-32 flex items-center justify-center">
            <p className="text-muted-foreground">Keine Daten</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Progress bar visualization */}
            <div className="h-4 rounded-full overflow-hidden flex">
              {data.breakdown.map((item) => (
                <div
                  key={item.device}
                  className={cn(deviceColors[item.device], 'transition-all duration-500')}
                  style={{ width: `${item.percentage}%` }}
                  title={`${deviceLabels[item.device]}: ${item.percentage}%`}
                />
              ))}
            </div>

            {/* Device cards */}
            <div className="grid grid-cols-3 gap-4">
              {data.breakdown.map((item) => (
                <div
                  key={item.device}
                  className="flex flex-col items-center text-center p-3 rounded-lg bg-secondary/50"
                >
                  <div className={cn(
                    'text-muted-foreground mb-2',
                    item.device === 'desktop' && 'text-blue-500',
                    item.device === 'mobile' && 'text-green-500',
                    item.device === 'tablet' && 'text-purple-500'
                  )}>
                    {deviceIcons[item.device]}
                  </div>
                  <div className="font-semibold">{item.percentage}%</div>
                  <div className="text-xs text-muted-foreground">
                    {deviceLabels[item.device]}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    ({item.count.toLocaleString('de-DE')})
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
