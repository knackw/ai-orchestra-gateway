import { Calendar, Lock } from 'lucide-react'
import { AdminPageHeaderClient } from '@/components/admin/AdminPageHeaderClient'
import { hasMarketingPermission } from '@/lib/actions/admin/marketing-permissions'
import { PostCalendar } from '@/components/admin/social/PostCalendar'

export default async function SocialCalendarPage() {
  // Check permission server-side
  const canView = await hasMarketingPermission('social_view')

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <Lock className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Keine Berechtigung</h2>
        <p className="text-muted-foreground text-center max-w-md">
          Sie haben keine Berechtigung, den Social Media Kalender anzuzeigen.
          Bitte kontaktieren Sie einen Administrator.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AdminPageHeaderClient
        title="Social Media Kalender"
        description="Übersicht und Planung aller Social Media Posts"
        helpPage="marketing-social-calendar"
        icon={<Calendar className="h-6 w-6" />}
      />

      <PostCalendar />
    </div>
  )
}
