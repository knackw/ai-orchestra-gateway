'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Target } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getGoalConversions, type GoalConversion } from '@/lib/actions/admin/website-analytics'
import { cn } from '@/lib/utils'

interface GoalConversionsProps {
  initialData?: GoalConversion[]
}

export function GoalConversions({ initialData }: GoalConversionsProps) {
  const [data, setData] = useState<GoalConversion[]>(initialData || [])
  const [isLoading, setIsLoading] = useState(!initialData)

  useEffect(() => {
    async function loadData() {
      if (initialData) return
      setIsLoading(true)
      try {
        const goals = await getGoalConversions(30)
        setData(goals)
      } catch (error) {
        console.error('Failed to load goal conversions:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [initialData])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Conversion Goals
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-40 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Laden...</div>
          </div>
        ) : data.length === 0 ? (
          <div className="h-40 flex items-center justify-center flex-col gap-2">
            <Target className="h-8 w-8 text-muted-foreground" />
            <p className="text-muted-foreground text-sm">Keine Conversion Goals definiert</p>
          </div>
        ) : (
          <div className="space-y-4">
            {data.map((goal) => (
              <div
                key={goal.goal_id}
                className="p-4 rounded-lg border bg-card hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium">{goal.goal_name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {goal.conversions_total.toLocaleString('de-DE')} Conversions gesamt
                    </p>
                  </div>
                  <Badge
                    variant={goal.conversions_today > 0 ? 'default' : 'secondary'}
                    className={cn(
                      goal.conversions_today > 0 && 'bg-green-100 text-green-800'
                    )}
                  >
                    +{goal.conversions_today} heute
                  </Badge>
                </div>

                {/* Conversion rate bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Conversion Rate</span>
                    <span className="font-medium">{goal.conversion_rate.toFixed(2)}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-500',
                        goal.conversion_rate >= 5 ? 'bg-green-500' :
                        goal.conversion_rate >= 2 ? 'bg-yellow-500' : 'bg-primary'
                      )}
                      style={{ width: `${Math.min(goal.conversion_rate * 10, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
