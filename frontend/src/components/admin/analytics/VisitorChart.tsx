'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useEffect, useState } from 'react'
import { getChartData, type ChartDataPoint } from '@/lib/actions/admin/website-analytics'

interface ChartBarProps {
  value: number
  maxValue: number
  label: string
  color?: string
}

function ChartBar({ value, maxValue, label, color = 'bg-primary' }: ChartBarProps) {
  const heightPercent = maxValue > 0 ? (value / maxValue) * 100 : 0

  return (
    <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
      <div className="w-full h-32 flex items-end justify-center">
        <div
          className={`w-full max-w-[20px] ${color} rounded-t transition-all duration-500`}
          style={{ height: `${heightPercent}%`, minHeight: value > 0 ? '4px' : '0' }}
          title={`${label}: ${value.toLocaleString('de-DE')}`}
        />
      </div>
      <span className="text-xs text-muted-foreground truncate w-full text-center">
        {label}
      </span>
    </div>
  )
}

interface VisitorChartProps {
  initialData?: ChartDataPoint[]
}

export function VisitorChart({ initialData }: VisitorChartProps) {
  const [metric, setMetric] = useState<'visitors' | 'pageviews'>('visitors')
  const [days, setDays] = useState<7 | 14 | 30>(7)
  const [data, setData] = useState<ChartDataPoint[]>(initialData || [])
  const [isLoading, setIsLoading] = useState(!initialData)

  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      try {
        const chartData = await getChartData(metric, days)
        setData(chartData)
      } catch (error) {
        console.error('Failed to load chart data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [metric, days])

  const maxValue = Math.max(...data.map(d => d.value), 1)

  // Format date label
  const formatDateLabel = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
  }

  // Calculate totals
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const avg = data.length > 0 ? Math.round(total / data.length) : 0

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Traffic-Übersicht</CardTitle>
        <div className="flex gap-2">
          <Tabs value={metric} onValueChange={(v) => setMetric(v as 'visitors' | 'pageviews')}>
            <TabsList className="h-8">
              <TabsTrigger value="visitors" className="text-xs h-6 px-2">
                Besucher
              </TabsTrigger>
              <TabsTrigger value="pageviews" className="text-xs h-6 px-2">
                Seitenaufrufe
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs value={String(days)} onValueChange={(v) => setDays(Number(v) as 7 | 14 | 30)}>
            <TabsList className="h-8">
              <TabsTrigger value="7" className="text-xs h-6 px-2">7T</TabsTrigger>
              <TabsTrigger value="14" className="text-xs h-6 px-2">14T</TabsTrigger>
              <TabsTrigger value="30" className="text-xs h-6 px-2">30T</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-40 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Laden...</div>
          </div>
        ) : data.length === 0 ? (
          <div className="h-40 flex items-center justify-center">
            <p className="text-muted-foreground">Keine Daten vorhanden</p>
          </div>
        ) : (
          <>
            <div className="flex gap-1 overflow-x-auto pb-2">
              {data.slice(-days).map((point) => (
                <ChartBar
                  key={point.date}
                  value={point.value}
                  maxValue={maxValue}
                  label={formatDateLabel(point.date)}
                  color={metric === 'visitors' ? 'bg-primary' : 'bg-blue-500'}
                />
              ))}
            </div>
            <div className="flex justify-between mt-4 text-sm text-muted-foreground border-t pt-4">
              <div>
                <span className="font-medium text-foreground">{total.toLocaleString('de-DE')}</span>{' '}
                {metric === 'visitors' ? 'Besucher' : 'Seitenaufrufe'} gesamt
              </div>
              <div>
                <span className="font-medium text-foreground">{avg.toLocaleString('de-DE')}</span>{' '}
                pro Tag im Durchschnitt
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
