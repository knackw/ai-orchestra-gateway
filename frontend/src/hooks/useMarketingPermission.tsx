'use client'

import React, { useEffect, useState } from 'react'
import {
  getCurrentUserMarketingPermission,
  type MarketingPermission,
  type PermissionKey,
} from '@/lib/actions/admin/marketing-permissions'

/**
 * Hook to check marketing permissions
 *
 * Usage:
 * const { hasPermission, isLoading } = useMarketingPermission('analytics_view')
 */
export function useMarketingPermission(permission?: PermissionKey) {
  const [permissions, setPermissions] = useState<MarketingPermission | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadPermissions() {
      try {
        const perms = await getCurrentUserMarketingPermission()
        setPermissions(perms)
      } catch (error) {
        console.error('Failed to load marketing permissions:', error)
        setPermissions(null)
      } finally {
        setIsLoading(false)
      }
    }
    loadPermissions()
  }, [])

  const hasPermission = permission
    ? permissions?.[permission] === true
    : false

  return {
    permissions,
    hasPermission,
    isLoading,
    // Helper functions for common checks
    canViewAnalytics: permissions?.analytics_view === true,
    canExportAnalytics: permissions?.analytics_export === true,
    canViewSEO: permissions?.seo_view === true,
    canEditSEO: permissions?.seo_edit === true,
    canViewSocial: permissions?.social_view === true,
    canCreateDraft: permissions?.social_create_draft === true,
    canPublish: permissions?.social_publish === true,
    canSchedule: permissions?.social_schedule === true,
    canManageAccounts: permissions?.social_manage_accounts === true,
  }
}

/**
 * Higher-order component for permission-based rendering
 *
 * Usage:
 * <MarketingPermissionGuard permission="analytics_view">
 *   <AnalyticsDashboard />
 * </MarketingPermissionGuard>
 */
interface MarketingPermissionGuardProps {
  permission: PermissionKey
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function MarketingPermissionGuard({
  permission,
  children,
  fallback = null,
}: MarketingPermissionGuardProps) {
  const { hasPermission, isLoading } = useMarketingPermission(permission)

  if (isLoading) {
    return null // Or a loading indicator
  }

  if (!hasPermission) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
