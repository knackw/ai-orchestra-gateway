'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays, LayoutGrid } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScheduleDialog } from './ScheduleDialog'
import { ScheduledPostCard } from './ScheduledPostCard'
import { cn } from '@/lib/utils'

// Mock data for scheduled posts
const mockScheduledPosts = [
  {
    id: '1',
    title: 'Produktlaunch Ankündigung',
    content: 'Wir freuen uns, unser neues Feature vorzustellen...',
    platforms: ['linkedin', 'twitter'],
    scheduledDate: new Date(2025, 11, 15, 9, 0),
    status: 'scheduled' as const,
  },
  {
    id: '2',
    title: 'Teamvorstellung',
    content: 'Lernen Sie unser großartiges Team kennen...',
    platforms: ['facebook', 'instagram'],
    scheduledDate: new Date(2025, 11, 15, 12, 0),
    status: 'scheduled' as const,
  },
  {
    id: '3',
    title: 'Weihnachtsgrüße',
    content: 'Frohe Weihnachten und ein erfolgreiches neues Jahr...',
    platforms: ['linkedin', 'facebook', 'twitter', 'instagram'],
    scheduledDate: new Date(2025, 11, 24, 18, 0),
    status: 'scheduled' as const,
  },
]

type ViewMode = 'month' | 'week'

export function PostCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('month')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showScheduleDialog, setShowScheduleDialog] = useState(false)

  // Calendar helpers
  const getMonthData = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    return { year, month, daysInMonth, startingDayOfWeek }
  }

  const { year, month, daysInMonth, startingDayOfWeek } = getMonthData()

  // Get posts for a specific date
  const getPostsForDate = (date: Date) => {
    return mockScheduledPosts.filter((post) => {
      return (
        post.scheduledDate.getDate() === date.getDate() &&
        post.scheduledDate.getMonth() === date.getMonth() &&
        post.scheduledDate.getFullYear() === date.getFullYear()
      )
    })
  }

  // Navigation
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  // Format month/year
  const monthNames = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ]
  const currentMonthYear = `${monthNames[month]} ${year}`

  // Generate calendar days
  const days = []
  const totalCells = Math.ceil((daysInMonth + startingDayOfWeek) / 7) * 7

  for (let i = 0; i < totalCells; i++) {
    const dayNumber = i - startingDayOfWeek + 1
    const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth
    const date = isCurrentMonth ? new Date(year, month, dayNumber) : null
    const isToday =
      date &&
      date.getDate() === new Date().getDate() &&
      date.getMonth() === new Date().getMonth() &&
      date.getFullYear() === new Date().getFullYear()
    const posts = date ? getPostsForDate(date) : []

    days.push({
      date,
      dayNumber: isCurrentMonth ? dayNumber : null,
      isCurrentMonth,
      isToday,
      posts,
    })
  }

  return (
    <div className="space-y-4">
      {/* Calendar Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <CardTitle>{currentMonthYear}</CardTitle>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToPreviousMonth}
                  aria-label="Vorheriger Monat"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={goToToday}>
                  Heute
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToNextMonth}
                  aria-label="Nächster Monat"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex gap-1 border rounded-md p-1">
                <Button
                  variant={viewMode === 'month' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('month')}
                  className="gap-2"
                >
                  <CalendarDays className="h-4 w-4" />
                  Monat
                </Button>
                <Button
                  variant={viewMode === 'week' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('week')}
                  className="gap-2"
                >
                  <LayoutGrid className="h-4 w-4" />
                  Woche
                </Button>
              </div>
              <Button onClick={() => setShowScheduleDialog(true)}>
                Post planen
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((day) => (
              <div
                key={day}
                className="text-center text-sm font-medium text-muted-foreground py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {days.map((day, index) => (
              <div
                key={index}
                className={cn(
                  'min-h-[120px] border rounded-lg p-2 transition-colors',
                  day.isCurrentMonth
                    ? 'bg-background hover:bg-accent/50 cursor-pointer'
                    : 'bg-muted/30',
                  day.isToday && 'border-primary border-2'
                )}
                onClick={() => {
                  if (day.date) {
                    setSelectedDate(day.date)
                  }
                }}
              >
                {day.dayNumber && (
                  <>
                    <div
                      className={cn(
                        'text-sm font-medium mb-2',
                        day.isToday
                          ? 'text-primary font-bold'
                          : 'text-foreground'
                      )}
                    >
                      {day.dayNumber}
                    </div>
                    <div className="space-y-1">
                      {day.posts.slice(0, 2).map((post) => (
                        <ScheduledPostCard
                          key={post.id}
                          post={post}
                          compact
                        />
                      ))}
                      {day.posts.length > 2 && (
                        <div className="text-xs text-muted-foreground text-center py-1">
                          +{day.posts.length - 2} weitere
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Selected Day Details */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle>
              Posts für {selectedDate.toLocaleDateString('de-DE', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getPostsForDate(selectedDate).map((post) => (
                <ScheduledPostCard key={post.id} post={post} />
              ))}
              {getPostsForDate(selectedDate).length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  Keine Posts für diesen Tag geplant
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Schedule Dialog */}
      <ScheduleDialog
        open={showScheduleDialog}
        onOpenChange={setShowScheduleDialog}
        initialDate={selectedDate || undefined}
      />
    </div>
  )
}
