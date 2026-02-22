'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

interface TrackingScriptProps {
  apiUrl?: string
  enabled?: boolean
}

/**
 * DSGVO-compliant Analytics Tracking Component
 *
 * Features:
 * - No cookies used
 * - No IP addresses stored
 * - Session ID rotates daily
 * - Completely anonymous
 *
 * Usage:
 * Add <TrackingScript /> to your layout.tsx
 */
export function TrackingScript({
  apiUrl = process.env.NEXT_PUBLIC_API_URL || '',
  enabled = process.env.NODE_ENV === 'production',
}: TrackingScriptProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const sessionIdRef = useRef<string | null>(null)
  const lastPageRef = useRef<string | null>(null)

  // Generate anonymous session ID (daily rotation)
  const getSessionId = () => {
    if (typeof window === 'undefined') return null

    const today = new Date().toISOString().split('T')[0]
    const storageKey = 'kihub_session'

    try {
      const stored = sessionStorage.getItem(storageKey)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed.date === today) {
          return parsed.id
        }
      }

      // Generate new session ID (anonymous hash, not identifiable)
      const newId = generateAnonymousId()
      sessionStorage.setItem(storageKey, JSON.stringify({ id: newId, date: today }))
      return newId
    } catch {
      // Fallback if sessionStorage is not available
      return generateAnonymousId()
    }
  }

  // Generate anonymous ID using random values (not fingerprinting)
  const generateAnonymousId = () => {
    const array = new Uint8Array(16)
    crypto.getRandomValues(array)
    return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('')
  }

  // Track pageview
  const trackPageview = async (path: string) => {
    if (!enabled || !apiUrl) return

    const sessionId = sessionIdRef.current || getSessionId()
    if (!sessionId) return

    sessionIdRef.current = sessionId

    // Don't track admin pages
    if (path.startsWith('/admin')) return

    // Get UTM parameters
    const utmSource = searchParams.get('utm_source')
    const utmMedium = searchParams.get('utm_medium')
    const utmCampaign = searchParams.get('utm_campaign')
    const utmTerm = searchParams.get('utm_term')
    const utmContent = searchParams.get('utm_content')

    const data = {
      session_id: sessionId,
      page_url: window.location.href,
      page_path: path,
      page_title: document.title,
      referrer_url: document.referrer || null,
      screen_width: window.screen.width,
      screen_height: window.screen.height,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      utm_term: utmTerm,
      utm_content: utmContent,
    }

    try {
      await fetch(`${apiUrl}/api/v1/admin/analytics/track/pageview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        // Don't wait for response, fire and forget
        keepalive: true,
      })
    } catch {
      // Silently fail, don't break the app
    }
  }

  // Track on route change
  useEffect(() => {
    if (!enabled) return

    const currentPath = pathname

    // Avoid duplicate tracking
    if (lastPageRef.current === currentPath) return
    lastPageRef.current = currentPath

    // Small delay to ensure page title is updated
    const timeout = setTimeout(() => {
      trackPageview(currentPath)
    }, 100)

    return () => clearTimeout(timeout)
  }, [pathname, enabled])

  // Track initial page load
  useEffect(() => {
    if (!enabled) return

    // Initial pageview
    sessionIdRef.current = getSessionId()

    if (sessionIdRef.current && pathname) {
      trackPageview(pathname)
      lastPageRef.current = pathname
    }
  }, [enabled])

  // This component doesn't render anything
  return null
}

/**
 * Track custom events
 *
 * Usage:
 * import { trackEvent } from '@/components/analytics/TrackingScript'
 * trackEvent('signup_started', 'conversion', { plan: 'pro' })
 */
export async function trackEvent(
  eventName: string,
  eventCategory?: string,
  eventData?: Record<string, unknown>
) {
  if (typeof window === 'undefined') return
  if (process.env.NODE_ENV !== 'production') return

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || ''
  if (!apiUrl) return

  // Get session ID from storage
  const storageKey = 'kihub_session'
  let sessionId: string | null = null

  try {
    const stored = sessionStorage.getItem(storageKey)
    if (stored) {
      const parsed = JSON.parse(stored)
      sessionId = parsed.id
    }
  } catch {
    return
  }

  if (!sessionId) return

  const data = {
    session_id: sessionId,
    event_name: eventName,
    event_category: eventCategory || null,
    event_data: eventData || null,
    page_path: window.location.pathname,
  }

  try {
    await fetch(`${apiUrl}/api/v1/admin/analytics/track/event`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
      keepalive: true,
    })
  } catch {
    // Silently fail
  }
}

/**
 * Pre-defined events for common actions
 */
export const AnalyticsEvents = {
  // Conversion events
  signupStarted: () => trackEvent('signup_started', 'conversion'),
  signupCompleted: () => trackEvent('signup_completed', 'conversion'),
  loginSuccess: () => trackEvent('login_success', 'auth'),
  apiKeyCreated: () => trackEvent('api_key_created', 'conversion'),

  // Engagement events
  ctaClick: (ctaName: string) => trackEvent('cta_click', 'engagement', { cta: ctaName }),
  pricingViewed: (plan?: string) => trackEvent('pricing_viewed', 'engagement', { plan }),
  docsViewed: (section: string) => trackEvent('docs_viewed', 'engagement', { section }),
  demoRequested: () => trackEvent('demo_requested', 'conversion'),

  // Error events
  errorOccurred: (errorType: string) => trackEvent('error_occurred', 'error', { type: errorType }),
}
