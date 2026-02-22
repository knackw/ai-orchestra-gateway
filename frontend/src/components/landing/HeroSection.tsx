'use client'

import * as React from 'react'
import { Shield, Server, Zap, Sparkles, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { WaitlistForm } from './WaitlistForm'

const trustBadges = [
  { icon: Shield, label: 'DSGVO-konform' },
  { icon: Server, label: 'EU Hosting' },
  { icon: Zap, label: '99.9% Uptime' },
]

export function HeroSection() {
  const [isVisible] = React.useState(true)
  const { toast } = useToast()

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleBetaClick = () => {
    toast({
      title: 'Beta-Phase',
      description: 'Die Registrierung ist derzeit nicht möglich. Wir befinden uns noch in der geschlossenen Beta-Phase.',
      duration: 5000,
    })
  }

  return (
    <section className="relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />

        {/* Animated floating elements */}
        <div className="absolute left-1/4 top-1/4 h-64 w-64 animate-pulse rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute right-1/4 top-1/3 h-96 w-96 animate-pulse rounded-full bg-secondary/5 blur-3xl" style={{ animationDelay: '1s' }} />
      </div>

      <div className="container relative">
        <div className="mx-auto flex max-w-5xl flex-col items-center py-8 text-center md:py-12">
          {/* Main content with fade-in animation */}
          <div
            className={cn(
              'transition-all duration-1000',
              isVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-10 opacity-0'
            )}
          >
            {/* Badge */}
            <div className="mb-8 inline-flex items-center rounded-full border bg-background/50 px-4 py-1.5 text-sm backdrop-blur-sm">
              <span className="mr-2 flex h-2 w-2">
                <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
              </span>
              <Sparkles className="mr-2 h-4 w-4 text-primary" />
              v2.0 jetzt verfügbar - Enterprise Ready
            </div>

            {/* Headline */}
            <h1 className="mb-6 bg-gradient-to-br from-foreground via-foreground to-foreground/70 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl md:text-6xl lg:text-7xl">
              KI-Power für Ihr Business
              <br />
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text">
                DSGVO-konform
              </span>
            </h1>

            {/* Subheadline */}
            <p className="mb-10 max-w-2xl text-lg text-muted-foreground md:text-xl">
              Multi-Provider AI Gateway mit Privacy Shield.
              <br className="hidden sm:inline" />
              Sichere AI-Integration für europäische Unternehmen.
            </p>

            {/* Beta Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-800">
              <Info className="h-4 w-4" />
              <span>Geschlossene Beta - Registrierung derzeit nicht möglich</span>
            </div>

            {/* Waitlist Form */}
            <div className="w-full max-w-md mx-auto">
              <WaitlistForm variant="compact" />
            </div>

            {/* Trust badges */}
            <div className="mt-16 flex flex-wrap items-center justify-center gap-8">
              {trustBadges.map((badge, index) => {
                const Icon = badge.icon
                return (
                  <div
                    key={badge.label}
                    className={cn(
                      'flex items-center gap-2 text-sm text-muted-foreground transition-all duration-500',
                      isVisible
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-10 opacity-0'
                    )}
                    style={{ transitionDelay: `${(index + 1) * 100}ms` }}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 transition-transform hover:scale-110">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium">{badge.label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
