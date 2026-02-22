/**
 * Privacy-Friendly Analytics Integration
 * MARKETING-002: Plausible Analytics (GDPR-compliant, cookieless)
 * 
 * @description Provides analytics tracking without cookies or personal data.
 * Plausible is hosted in the EU and fully GDPR-compliant.
 */

'use client';

import { useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';

// Configuration (set via environment variables in production)
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || 'ai-legal-ops.de';
const PLAUSIBLE_API_HOST = process.env.NEXT_PUBLIC_PLAUSIBLE_API_HOST || 'https://plausible.io';

// Type declarations for Plausible on window
declare global {
  interface Window {
    plausible?: (
      eventName: string,
      options?: { props?: Record<string, string | number | boolean>; u?: string }
    ) => void;
  }
}

/**
 * Check if analytics is enabled and Plausible is loaded
 */
export function isAnalyticsEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return !!window.plausible;
}

/**
 * Track a custom event with optional properties
 */
export function trackEvent(
  eventName: string,
  props?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  
  const plausible = window.plausible;
  if (!plausible) {
    if (process.env.NODE_ENV === 'development') {
      console.log('[Analytics] Event:', eventName, props);
    }
    return;
  }

  try {
    plausible(eventName, { props });
  } catch (error) {
    console.error('[Analytics] Failed to track event:', error);
  }
}

/**
 * Track a pageview
 */
export function trackPageview(url?: string): void {
  if (typeof window === 'undefined') return;
  
  const plausible = window.plausible;
  if (!plausible) return;

  try {
    plausible('pageview', { u: url || window.location.href });
  } catch (error) {
    console.error('[Analytics] Failed to track pageview:', error);
  }
}

// Predefined event tracking functions
export const trackSignup = (plan?: string) => trackEvent('signup', plan ? { plan } : undefined);
export const trackLogin = (method: 'email' | 'google' | 'github' = 'email') => trackEvent('login', { method });
export const trackApiKeyCreated = (keyName?: string) => trackEvent('api_key_created', keyName ? { name: keyName } : undefined);
export const trackPaymentCompleted = (amount: number, currency = 'EUR', plan?: string) => 
  trackEvent('payment_completed', { amount, currency, ...(plan && { plan }) });
export const trackFeatureUsage = (feature: 'generate' | 'vision' | 'audio' | 'embeddings' | 'playground') => 
  trackEvent('feature_used', { feature });
export const trackDocsView = (section: string) => trackEvent('docs_view', { section });
export const trackContactSubmit = (category?: string) => trackEvent('contact_submit', category ? { category } : undefined);
export const trackPricingView = (plan: string) => trackEvent('pricing_view', { plan });
export const trackCtaClick = (location: string, cta: string) => trackEvent('cta_click', { location, cta });
export const trackError = (errorType: string, page?: string) => trackEvent('error', { type: errorType, ...(page && { page }) });

/**
 * Plausible script configuration
 */
export function getPlausibleScriptProps() {
  return {
    defer: true,
    'data-domain': PLAUSIBLE_DOMAIN,
    src: `${PLAUSIBLE_API_HOST}/js/script.js`,
  };
}

/**
 * React hook for analytics integration
 */
export function useAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    trackPageview();
  }, [pathname]);

  const track = useCallback(
    (eventName: string, props?: Record<string, string | number | boolean>) => {
      trackEvent(eventName, props);
    },
    []
  );

  return {
    trackEvent: track,
    trackPageview,
    trackSignup,
    trackLogin,
    trackApiKeyCreated,
    trackPaymentCompleted,
    trackFeatureUsage,
    trackDocsView,
    trackContactSubmit,
    trackPricingView,
    trackCtaClick,
    trackError,
    isEnabled: isAnalyticsEnabled,
  };
}
