'use client'

import { useEffect, ReactNode } from 'react'
import { HelpCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHelp, HelpPage } from '@/contexts/HelpContext'
import { cn } from '@/lib/utils'

export interface AdminPageHeaderProps {
  title: string
  description?: string
  helpPage: HelpPage
  icon?: ReactNode
  actions?: ReactNode
  className?: string
}

export function AdminPageHeader({
  title,
  description,
  helpPage,
  icon,
  actions,
  className,
}: AdminPageHeaderProps) {
  const { toggleHelp, setHelpPage, isHelpOpen } = useHelp()

  // Set the help page when component mounts or helpPage changes
  useEffect(() => {
    setHelpPage(helpPage)
  }, [helpPage, setHelpPage])

  return (
    <div className={cn('mb-6', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {icon}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  'h-8 w-8 rounded-full',
                  isHelpOpen && 'bg-primary/10 text-primary'
                )}
                onClick={toggleHelp}
                title="Hilfe anzeigen"
              >
                <HelpCircle className="h-5 w-5" />
                <span className="sr-only">Hilfe</span>
              </Button>
            </div>
            {description && (
              <p className="text-muted-foreground mt-1">{description}</p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
