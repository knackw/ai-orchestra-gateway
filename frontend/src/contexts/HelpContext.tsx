'use client'

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'

export type HelpPage =
  | 'llm-config'
  | 'playground'
  | 'privacy-shield'
  | 'tenants'
  | 'users'
  | 'audit-logs'
  | 'analytics'
  | 'billing'
  | 'pricing'
  | 'licenses'
  | 'settings'
  | 'admin-overview'
  | 'proxy-config'
  | 'dashboard-overview'
  | 'marketing-analytics'
  | 'marketing-seo'
  | 'marketing-social'
  | 'marketing-permissions'
  | 'marketing-overview'
  | 'marketing-social-posts'
  | 'marketing-social-calendar'
  | 'marketing-social-approvals'
  | 'marketing-social-analytics'
  | 'social-accounts'
  | 'ai-oversight'
  | 'bias-testing'
  | 'prompt-archive'
  | 'provider-whitelist'

interface HelpContextType {
  isHelpOpen: boolean
  isSidebarCollapsed: boolean
  currentHelpPage: HelpPage
  openHelp: (page?: HelpPage) => void
  closeHelp: () => void
  toggleHelp: () => void
  setHelpPage: (page: HelpPage) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
}

const HelpContext = createContext<HelpContextType | undefined>(undefined)

const HELP_OPEN_KEY = 'admin-help-open'
const SIDEBAR_COLLAPSED_KEY = 'admin-sidebar-collapsed'

interface HelpProviderProps {
  children: ReactNode
}

export function HelpProvider({ children }: HelpProviderProps) {
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [currentHelpPage, setCurrentHelpPage] = useState<HelpPage>('admin-overview')
  const [isInitialized, setIsInitialized] = useState(false)

  // Load persisted state from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedHelpOpen = localStorage.getItem(HELP_OPEN_KEY)
      const savedSidebarCollapsed = localStorage.getItem(SIDEBAR_COLLAPSED_KEY)

      if (savedHelpOpen !== null) {
        setIsHelpOpen(savedHelpOpen === 'true')
      }
      if (savedSidebarCollapsed !== null) {
        setIsSidebarCollapsed(savedSidebarCollapsed === 'true')
      }
      setIsInitialized(true)
    }
  }, [])

  // Persist help open state
  useEffect(() => {
    if (isInitialized && typeof window !== 'undefined') {
      localStorage.setItem(HELP_OPEN_KEY, String(isHelpOpen))
    }
  }, [isHelpOpen, isInitialized])

  // Persist sidebar collapsed state
  useEffect(() => {
    if (isInitialized && typeof window !== 'undefined') {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isSidebarCollapsed))
    }
  }, [isSidebarCollapsed, isInitialized])

  const openHelp = useCallback((page?: HelpPage) => {
    if (page) {
      setCurrentHelpPage(page)
    }
    setIsHelpOpen(true)
  }, [])

  const closeHelp = useCallback(() => {
    setIsHelpOpen(false)
  }, [])

  const toggleHelp = useCallback(() => {
    setIsHelpOpen(prev => !prev)
  }, [])

  const setHelpPage = useCallback((page: HelpPage) => {
    setCurrentHelpPage(page)
  }, [])

  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed(prev => !prev)
  }, [])

  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    setIsSidebarCollapsed(collapsed)
  }, [])

  return (
    <HelpContext.Provider
      value={{
        isHelpOpen,
        isSidebarCollapsed,
        currentHelpPage,
        openHelp,
        closeHelp,
        toggleHelp,
        setHelpPage,
        toggleSidebar,
        setSidebarCollapsed,
      }}
    >
      {children}
    </HelpContext.Provider>
  )
}

export function useHelp() {
  const context = useContext(HelpContext)
  if (context === undefined) {
    // Return default values when used outside provider
    return {
      isHelpOpen: false,
      isSidebarCollapsed: false,
      currentHelpPage: 'admin-overview' as HelpPage,
      openHelp: () => {},
      closeHelp: () => {},
      toggleHelp: () => {},
      setHelpPage: () => {},
      toggleSidebar: () => {},
      setSidebarCollapsed: () => {},
    }
  }
  return context
}
