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
import { FileText } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getTopPages, type TopPage } from '@/lib/actions/admin/website-analytics'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface TopPagesTableProps {
  initialData?: TopPage[]
}

export function TopPagesTable({ initialData }: TopPagesTableProps) {
  const [days, setDays] = useState<7 | 14 | 30>(7)
  const [data, setData] = useState<TopPage[]>(initialData || [])
  const [isLoading, setIsLoading] = useState(!initialData)

  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      try {
        const pages = await getTopPages(days, 10)
        setData(pages)
      } catch (error) {
        console.error('Failed to load top pages:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [days])

  const maxViews = Math.max(...data.map(p => p.views), 1)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Top Seiten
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
                <TableHead>Seite</TableHead>
                <TableHead className="text-right w-24">Aufrufe</TableHead>
                <TableHead className="w-32"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((page) => (
                <TableRow key={page.path}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium truncate max-w-[300px]" title={page.title}>
                        {page.title}
                      </span>
                      <span className="text-xs text-muted-foreground truncate max-w-[300px]" title={page.path}>
                        {page.path}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {page.views.toLocaleString('de-DE')}
                  </TableCell>
                  <TableCell>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(page.views / maxViews) * 100}%` }}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
