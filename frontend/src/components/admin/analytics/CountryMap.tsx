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
import { MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getCountryBreakdown, type CountryBreakdown } from '@/lib/actions/admin/website-analytics'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface CountryMapProps {
  initialData?: CountryBreakdown[]
}

// Country code to name mapping (common countries)
const countryNames: Record<string, string> = {
  DE: 'Deutschland',
  AT: 'Österreich',
  CH: 'Schweiz',
  US: 'USA',
  GB: 'Großbritannien',
  FR: 'Frankreich',
  IT: 'Italien',
  ES: 'Spanien',
  NL: 'Niederlande',
  BE: 'Belgien',
  PL: 'Polen',
  CZ: 'Tschechien',
  SE: 'Schweden',
  DK: 'Dänemark',
  NO: 'Norwegen',
  FI: 'Finnland',
  PT: 'Portugal',
  IE: 'Irland',
  LU: 'Luxemburg',
  LI: 'Liechtenstein',
}

function getCountryName(code: string): string {
  return countryNames[code] || code
}

function getFlagEmoji(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0))
  return String.fromCodePoint(...codePoints)
}

export function CountryMap({ initialData }: CountryMapProps) {
  const [days, setDays] = useState<7 | 14 | 30>(7)
  const [data, setData] = useState<CountryBreakdown[]>(initialData || [])
  const [isLoading, setIsLoading] = useState(!initialData)

  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      try {
        const countries = await getCountryBreakdown(days, 10)
        setData(countries)
      } catch (error) {
        console.error('Failed to load country breakdown:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [days])

  const maxCount = Math.max(...data.map(c => c.count), 1)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Besucher nach Land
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
                <TableHead>Land</TableHead>
                <TableHead className="text-right w-20">Besucher</TableHead>
                <TableHead className="text-right w-16">%</TableHead>
                <TableHead className="w-24"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((country) => (
                <TableRow key={country.country_code}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getFlagEmoji(country.country_code)}</span>
                      <span className="font-medium">{getCountryName(country.country_code)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {country.count.toLocaleString('de-DE')}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {country.percentage.toFixed(1)}%
                  </TableCell>
                  <TableCell>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(country.count / maxCount) * 100}%` }}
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
