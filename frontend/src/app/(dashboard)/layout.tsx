import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { UserProvider, UserRole } from '@/contexts/UserContext'
import { OnboardingClientWrapper } from '@/components/providers/onboarding-client-wrapper'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get role from app_metadata
  const userRole = (user.app_metadata?.role || 'user') as UserRole
  const userName = user.user_metadata?.name || null
  const userEmail = user.email || null

  return (
    <UserProvider role={userRole} email={userEmail} name={userName}>
      <OnboardingClientWrapper>
        <DashboardLayout>{children}</DashboardLayout>
      </OnboardingClientWrapper>
    </UserProvider>
  )
}
