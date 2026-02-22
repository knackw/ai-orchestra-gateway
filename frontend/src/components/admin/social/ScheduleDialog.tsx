'use client'

import { useState } from 'react'
import { Clock, Calendar as CalendarIcon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { BestTimesSuggestion } from './BestTimesSuggestion'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface ScheduleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialDate?: Date
  postId?: string
}

export function ScheduleDialog({
  open,
  onOpenChange,
  initialDate,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  postId,
}: ScheduleDialogProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(
    initialDate || new Date()
  )
  const [selectedTime, setSelectedTime] = useState<string>('09:00')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    'linkedin',
  ])

  // Generate time options (every 30 minutes)
  const timeOptions = []
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const h = hour.toString().padStart(2, '0')
      const m = minute.toString().padStart(2, '0')
      timeOptions.push(`${h}:${m}`)
    }
  }

  const handleSchedule = () => {
    // In production, this would call an API
    const [hours, minutes] = selectedTime.split(':').map(Number)
    const scheduledDateTime = new Date(selectedDate)
    scheduledDateTime.setHours(hours, minutes, 0, 0)

    console.log('Scheduling post for:', scheduledDateTime)
    console.log('Platforms:', selectedPlatforms)

    // Close dialog
    onOpenChange(false)
  }

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time)
  }

  // Simple date picker
  const renderDatePicker = () => {
    const today = new Date()
    const year = selectedDate.getFullYear()
    const month = selectedDate.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const firstDayOfWeek = new Date(year, month, 1).getDay()

    const days = []
    const totalCells = Math.ceil((daysInMonth + firstDayOfWeek) / 7) * 7

    for (let i = 0; i < totalCells; i++) {
      const dayNumber = i - firstDayOfWeek + 1
      const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth
      const date = isCurrentMonth ? new Date(year, month, dayNumber) : null
      const isSelected =
        date &&
        date.getDate() === selectedDate.getDate() &&
        date.getMonth() === selectedDate.getMonth() &&
        date.getFullYear() === selectedDate.getFullYear()
      const isToday =
        date &&
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      const isPast =
        date && date < today && !isToday

      days.push({
        date,
        dayNumber: isCurrentMonth ? dayNumber : null,
        isCurrentMonth,
        isSelected,
        isToday,
        isPast,
      })
    }

    const monthNames = [
      'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
      'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
    ]

    return (
      <div className="p-3 w-[280px]">
        <div className="flex items-center justify-between mb-4">
          <button
            className="p-1 hover:bg-accent rounded"
            onClick={() => setSelectedDate(new Date(year, month - 1, 1))}
          >
            ‹
          </button>
          <div className="font-medium">
            {monthNames[month]} {year}
          </div>
          <button
            className="p-1 hover:bg-accent rounded"
            onClick={() => setSelectedDate(new Date(year, month + 1, 1))}
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-muted-foreground p-1"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => (
            <button
              key={index}
              disabled={!day.isCurrentMonth || Boolean(day.isPast)}
              onClick={() => {
                if (day.date) {
                  setSelectedDate(day.date)
                }
              }}
              className={cn(
                'p-2 text-sm rounded hover:bg-accent transition-colors',
                !day.isCurrentMonth && 'invisible',
                day.isCurrentMonth && 'hover:bg-accent',
                day.isSelected && 'bg-primary text-primary-foreground hover:bg-primary/90',
                day.isToday && !day.isSelected && 'border border-primary',
                day.isPast && 'text-muted-foreground cursor-not-allowed'
              )}
            >
              {day.dayNumber}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Post planen</DialogTitle>
          <DialogDescription>
            Wählen Sie Datum und Uhrzeit für die Veröffentlichung
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Date and Time Selection */}
          <div className="grid grid-cols-2 gap-4">
            {/* Date Picker */}
            <div className="space-y-2">
              <Label>Datum</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !selectedDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? (
                      selectedDate.toLocaleDateString('de-DE', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    ) : (
                      <span>Datum wählen</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  {renderDatePicker()}
                </PopoverContent>
              </Popover>
            </div>

            {/* Time Picker */}
            <div className="space-y-2">
              <Label>Uhrzeit</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <Clock className="mr-2 h-4 w-4" />
                    {selectedTime}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <div className="max-h-[300px] overflow-y-auto p-2">
                    {timeOptions.map((time) => (
                      <button
                        key={time}
                        onClick={() => {
                          handleTimeSelect(time)
                        }}
                        className={cn(
                          'w-full text-left px-3 py-2 rounded hover:bg-accent transition-colors',
                          selectedTime === time &&
                            'bg-primary text-primary-foreground hover:bg-primary/90'
                        )}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Best Times Suggestion */}
          <BestTimesSuggestion
            platforms={selectedPlatforms}
            onTimeSelect={handleTimeSelect}
          />

          {/* Platform Selection */}
          <div className="space-y-2">
            <Label>Plattformen</Label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'linkedin', name: 'LinkedIn', color: 'bg-sky-100 text-sky-800' },
                { id: 'twitter', name: 'X (Twitter)', color: 'bg-gray-100 text-gray-800' },
                { id: 'facebook', name: 'Facebook', color: 'bg-blue-100 text-blue-800' },
                { id: 'instagram', name: 'Instagram', color: 'bg-pink-100 text-pink-800' },
                { id: 'threads', name: 'Threads', color: 'bg-purple-100 text-purple-800' },
              ].map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => {
                    setSelectedPlatforms((prev) =>
                      prev.includes(platform.id)
                        ? prev.filter((p) => p !== platform.id)
                        : [...prev, platform.id]
                    )
                  }}
                  className={cn(
                    'px-3 py-1 rounded-full text-sm font-medium transition-all',
                    selectedPlatforms.includes(platform.id)
                      ? platform.color
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  {platform.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleSchedule}>Post planen</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
