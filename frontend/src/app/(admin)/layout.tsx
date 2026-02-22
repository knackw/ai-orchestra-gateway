import { AdminLayout } from '@/components/admin/AdminLayout'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check admin role from app_metadata (set via Supabase Admin API)
  // app_metadata is the standard place for roles in Supabase Auth
  const userRole = user.app_metadata?.role || 'user'
  const allowedRoles = ['admin', 'superadmin']
  const hasAdminAccess = allowedRoles.includes(userRole)

  // Redirect non-admins to dashboard
  if (!hasAdminAccess) {
    redirect('/dashboard')
  }

  return <AdminLayout>{children}</AdminLayout>
}
