'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Building2,
  Key,
  Users,
  FileText,
  BarChart3,
  CreditCard,
  Settings,
  ArrowLeft,
  Shield,
  Sparkles,
  Server,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Search,
  Share2,
  ChevronDown,
  Calendar,
  LineChart,
  Globe,
  Bot,
  Bell,
  Archive,
  Eye,
  Lock,
  Scale,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useHelp } from '@/contexts/HelpContext'

interface NavigationItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  children?: NavigationItem[]
}

const navigationItems: NavigationItem[] = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    title: 'Benachrichtigungen',
    href: '/admin/notifications',
    icon: Bell,
  },
  {
    title: 'Mandanten',
    href: '/admin/tenants',
    icon: Building2,
  },
  {
    title: 'Lizenzen',
    href: '/admin/licenses',
    icon: Key,
  },
  {
    title: 'Benutzer',
    href: '/admin/users',
    icon: Users,
  },
  {
    title: 'Audit-Logs',
    href: '/admin/audit-logs',
    icon: FileText,
  },
  // Marketing Suite Section
  {
    title: 'Marketing',
    href: '/admin/marketing',
    icon: TrendingUp,
    children: [
      {
        title: 'Analytics',
        href: '/admin/marketing/analytics',
        icon: BarChart3,
      },
      {
        title: 'SEO',
        href: '/admin/marketing/seo',
        icon: Search,
        children: [
          {
            title: 'Seiten & Meta',
            href: '/admin/marketing/seo',
            icon: Globe,
          },
          {
            title: 'AI Crawler',
            href: '/admin/marketing/seo#crawlers',
            icon: Bot,
          },
          {
            title: 'robots.txt',
            href: '/admin/marketing/seo#robots',
            icon: FileText,
          },
        ],
      },
      {
        title: 'Social',
        href: '/admin/marketing/social',
        icon: Share2,
        children: [
          {
            title: 'Accounts',
            href: '/admin/marketing/social/accounts',
            icon: Users,
          },
          {
            title: 'Posts',
            href: '/admin/marketing/social/posts',
            icon: FileText,
          },
          {
            title: 'Kalender',
            href: '/admin/marketing/social/calendar',
            icon: Calendar,
          },
          {
            title: 'Analytics',
            href: '/admin/marketing/social/analytics',
            icon: LineChart,
          },
        ],
      },
    ],
  },
  {
    title: 'API Analytics',
    href: '/admin/analytics',
    icon: BarChart3,
  },
  {
    title: 'Abrechnung',
    href: '/admin/billing',
    icon: CreditCard,
  },
  {
    title: 'Privacy Shield',
    href: '/admin/privacy-test',
    icon: Shield,
  },
  // DPO Compliance Section (EU AI Act)
  {
    title: 'DPO Compliance',
    href: '/admin/ai-oversight',
    icon: Eye,
    children: [
      {
        title: 'KI-Aufsicht',
        href: '/admin/ai-oversight',
        icon: Eye,
      },
      {
        title: 'Bias Testing',
        href: '/admin/bias-testing',
        icon: Scale,
      },
      {
        title: 'Prompt-Archiv',
        href: '/admin/prompt-archive',
        icon: Archive,
      },
      {
        title: 'Provider-Whitelist',
        href: '/admin/provider-whitelist',
        icon: Lock,
      },
    ],
  },
  {
    title: 'LLM Konfiguration',
    href: '/admin/llm-config',
    icon: Server,
  },
  {
    title: 'AI Playground',
    href: '/admin/playground',
    icon: Sparkles,
  },
  {
    title: 'Model Pricing',
    href: '/admin/pricing',
    icon: DollarSign,
  },
  {
    title: 'Einstellungen',
    href: '/admin/settings',
    icon: Settings,
  },
]

interface AdminSidebarProps {
  className?: string
}

export function AdminSidebar({ className }: AdminSidebarProps) {
  const pathname = usePathname()
  const { isSidebarCollapsed, toggleSidebar } = useHelp()
  const [expandedItems, setExpandedItems] = useState<string[]>(['Marketing', 'DPO Compliance'])

  const toggleExpanded = (title: string) => {
    setExpandedItems(prev =>
      prev.includes(title)
        ? prev.filter(t => t !== title)
        : [...prev, title]
    )
  }

  const renderNavItem = (item: NavigationItem, depth = 0) => {
    const Icon = item.icon
    const isActive = pathname === item.href || (item.children && pathname.startsWith(item.href))
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedItems.includes(item.title)

    // For items with children
    if (hasChildren && !isSidebarCollapsed) {
      return (
        <div key={item.href}>
          <Button
            variant={isActive ? 'secondary' : 'ghost'}
            className={cn(
              'w-full justify-between',
              isActive && 'bg-secondary/50',
              depth > 0 && 'h-8 text-sm'
            )}
            onClick={() => toggleExpanded(item.title)}
          >
            <span className="flex items-center">
              <Icon className={cn('h-4 w-4 mr-3', depth > 0 && 'h-3 w-3 mr-2')} />
              {item.title}
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform',
                isExpanded && 'rotate-180',
                depth > 0 && 'h-3 w-3'
              )}
            />
          </Button>
          {isExpanded && (
            <div className={cn(
              'mt-1 space-y-1 border-l',
              depth === 0 ? 'ml-4 pl-2' : 'ml-3 pl-2'
            )}>
              {item.children!.map(child => renderNavItem(child, depth + 1))}
            </div>
          )}
        </div>
      )
    }

    const button = (
      <Button
        variant={isActive ? 'secondary' : 'ghost'}
        className={cn(
          'w-full',
          isSidebarCollapsed ? 'justify-center px-2' : 'justify-start',
          isActive && 'bg-secondary',
          depth > 0 && 'h-8 text-sm',
          depth > 1 && 'text-xs h-7'
        )}
      >
        <Icon className={cn(
          'h-4 w-4',
          !isSidebarCollapsed && 'mr-3',
          depth > 0 && 'h-3 w-3',
          depth > 1 && 'h-3 w-3 mr-2'
        )} />
        {!isSidebarCollapsed && item.title}
      </Button>
    )

    if (isSidebarCollapsed) {
      return (
        <Tooltip key={item.href}>
          <TooltipTrigger asChild>
            <Link href={item.href}>{button}</Link>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>{item.title}</p>
          </TooltipContent>
        </Tooltip>
      )
    }

    return (
      <Link key={item.href} href={item.href}>
        {button}
      </Link>
    )
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div
        className={cn(
          'flex h-full flex-col border-r bg-card transition-all duration-300',
          isSidebarCollapsed ? 'w-16' : 'w-64',
          className
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center border-b px-4">
          {!isSidebarCollapsed && (
            <h2 className="text-lg font-semibold flex-1">Admin Dashboard</h2>
          )}
          <Button
            variant="ghost"
            size="icon"
            className={cn('h-8 w-8', isSidebarCollapsed && 'mx-auto')}
            onClick={toggleSidebar}
            title={isSidebarCollapsed ? 'Sidebar erweitern' : 'Sidebar einklappen'}
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-2 overflow-y-auto">
          {navigationItems.map((item) => renderNavItem(item))}
        </nav>

        <Separator />

        {/* Footer */}
        <div className="p-2">
          {isSidebarCollapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href="/dashboard">
                  <Button variant="outline" className="w-full justify-center px-2">
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Zurück zu Benutzer-Dashboard</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Link href="/dashboard">
              <Button variant="outline" className="w-full justify-start">
                <ArrowLeft className="mr-3 h-4 w-4" />
                Zurück
              </Button>
            </Link>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
