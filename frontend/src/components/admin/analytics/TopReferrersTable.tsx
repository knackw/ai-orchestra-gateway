'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Globe, Link2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getTopReferrers, type TopReferrer } from '@/lib/actions/admin/website-analytics'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'

interface TopReferrersTableProps {
  initialData?: TopReferrer[]
}

// Map common referrer domains to readable names
const referrerLabels: Record<string, { label: string; color: string }> = {
  'google.com': { label: 'Google', color: 'bg-blue-100 text-blue-800' },
  'google.de': { label: 'Google DE', color: 'bg-blue-100 text-blue-800' },
  'facebook.com': { label: 'Facebook', color: 'bg-indigo-100 text-indigo-800' },
  'linkedin.com': { label: 'LinkedIn', color: 'bg-sky-100 text-sky-800' },
  'twitter.com': { label: 'X (Twitter)', color: 'bg-gray-100 text-gray-800' },
  'x.com': { label: 'X', color: 'bg-gray-100 text-gray-800' },
  't.co': { label: 'X (Twitter)', color: 'bg-gray-100 text-gray-800' },
  'instagram.com': { label: 'Instagram', color: 'bg-pink-100 text-pink-800' },
  'youtube.com': { label: 'YouTube', color: 'bg-red-100 text-red-800' },
  'bing.com': { label: 'Bing', color: 'bg-cyan-100 text-cyan-800' },
  'duckduckgo.com': { label: 'DuckDuckGo', color: 'bg-orange-100 text-orange-800' },
}

function getReferrerInfo(domain: string): { label: string; color: string } {
  // Check for exact match first
  if (referrerLabels[domain]) {
    return referrerLabels[domain]
  }

  // Check for partial match (e.g., 'www.google.com' -> 'google.com')
  for (const [key, value] of Object.entries(referrerLabels)) {
    if (domain.includes(key)) {
      return value
    }
  }

  // Default
  return { label: domain, color: 'bg-secondary text-secondary-foreground' }
}

export function TopReferrersTable({ initialData }: TopReferrersTableProps) {
  const [days, setDays] = useState<7 | 14 | 30>(7)
  const [data, setData] = useState<TopReferrer[]>(initialData || [])
  const [isLoading, setIsLoading] = useState(!initialData)

  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      try {
        const referrers = await getTopReferrers(days, 10)
        setData(referrers)
      } catch (error) {
        console.error('Failed to load top referrers:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [days])

  const totalCount = data.reduce((sum, r) => sum + r.count, 0)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Link2 className="h-5 w-5" />
          Traffic-Quellen
        </CardTitle>
        <Tabs value={String(days)} onValueChange={(v) => setDays(Number(v) as 7 | 14 | 30)}>
          <TabsList className="h-8">
            <TabsTrigger value="7" className="text-xs h-6 px-2">7T</TabsTrigger>
            <TabsTrigger value="14" className="text-xs h-6 px-2">14T</TabsTrigger>
            <TabsTrigger value="30" className="text-xs h-6 px-2">30T</TabsTrigger>
          </TabsList>
        </Tabs>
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quelle</TableHead>
                <TableHead className="text-right w-20">Besucher</TableHead>
                <TableHead className="text-right w-16">%</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((referrer) => {
                const info = getReferrerInfo(referrer.domain)
                const percentage = totalCount > 0 ? (referrer.count / totalCount) * 100 : 0

                return (
                  <TableRow key={referrer.domain}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <Badge variant="secondary" className={info.color}>
                          {info.label}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {referrer.count.toLocaleString('de-DE')}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {percentage.toFixed(1)}%
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
