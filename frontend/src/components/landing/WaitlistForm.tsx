'use client'

import * as React from 'react'
import { Mail, ArrowRight, CheckCircle, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'

interface WaitlistFormProps {
  className?: string
  variant?: 'default' | 'compact'
}

export function WaitlistForm({ className = '', variant = 'default' }: WaitlistFormProps) {
  const [email, setEmail] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isSubmitted, setIsSubmitted] = React.useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email.trim()) return

    setIsSubmitting(true)

    try {
      // TODO: Implement actual API call to save waitlist email
      // For now, simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      // In production, you would call your backend:
      // await fetch('/api/waitlist', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email }),
      // })

      setIsSubmitted(true)
      setEmail('')

      toast({
        title: 'Erfolgreich eingetragen!',
        description: 'Wir benachrichtigen Sie, sobald AI Legal Ops verfügbar ist.',
      })
    } catch {
      toast({
        variant: 'destructive',
        title: 'Fehler',
        description: 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className={`${className}`}>
        <div className="flex items-center justify-center gap-3 rounded-lg border border-green-300 bg-green-50 p-4 text-green-800">
          <CheckCircle className="h-5 w-5 flex-shrink-0" />
          <div>
            <p className="font-medium">Sie sind auf der Warteliste!</p>
            <p className="text-sm text-green-700">
              Wir benachrichtigen Sie per E-Mail, sobald AI Legal Ops verfügbar ist.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'compact') {
    return (
      <form onSubmit={handleSubmit} className={`${className}`}>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="email"
              placeholder="ihre@email.de"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
              className="pl-10"
            />
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </Button>
        </div>
      </form>
    )
  }

  return (
    <div className={`rounded-xl border bg-card p-6 shadow-sm ${className}`}>
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <Mail className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold">Warteliste beitreten</h3>
          <p className="text-sm text-muted-foreground">
            Erfahren Sie als Erster, wenn wir starten
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          type="email"
          placeholder="ihre@email.de"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isSubmitting}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Wird eingetragen...
            </>
          ) : (
            <>
              Benachrichtigen lassen
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-3 text-center text-xs text-muted-foreground">
        Kein Spam. Nur wichtige Updates. Jederzeit abmeldbar.
      </p>
    </div>
  )
}
