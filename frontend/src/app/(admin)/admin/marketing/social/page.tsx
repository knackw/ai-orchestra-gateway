import { Share2, Construction, Lock } from 'lucide-react'
import { AdminPageHeaderClient } from '@/components/admin/AdminPageHeaderClient'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { hasMarketingPermission } from '@/lib/actions/admin/marketing-permissions'

export default async function SocialPublishingPage() {
  // Check permission server-side
  const canView = await hasMarketingPermission('social_view')

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <Lock className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Keine Berechtigung</h2>
        <p className="text-muted-foreground text-center max-w-md">
          Sie haben keine Berechtigung, Social Publishing anzuzeigen.
          Bitte kontaktieren Sie einen Administrator.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AdminPageHeaderClient
        title="Social Publishing"
        description="Posts erstellen und auf mehreren Plattformen veröffentlichen"
        helpPage="marketing-social"
        icon={<Share2 className="h-6 w-6" />}
      />

      <Card className="border-dashed">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Construction className="h-8 w-8 text-yellow-500" />
            <div>
              <CardTitle>Coming Soon</CardTitle>
              <CardDescription>
                Social Publishing wird in Phase 3 implementiert
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <p className="text-sm text-muted-foreground mb-4">Unterstützte Plattformen:</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">Facebook</Badge>
                <Badge variant="secondary" className="bg-sky-100 text-sky-800">LinkedIn</Badge>
                <Badge variant="secondary" className="bg-gray-100 text-gray-800">X (Twitter)</Badge>
                <Badge variant="secondary" className="bg-pink-100 text-pink-800">Instagram</Badge>
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">Threads</Badge>
              </div>
            </div>

            <div className="space-y-4 text-sm text-muted-foreground">
              <p>Geplante Features:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Post Editor</strong> - Rich Text mit Medien-Upload</li>
                <li><strong>Multi-Platform</strong> - Ein Post, mehrere Plattformen</li>
                <li><strong>Scheduling</strong> - Posts für später planen</li>
                <li><strong>Kalender-Ansicht</strong> - Übersicht aller geplanten Posts</li>
                <li><strong>Analytics</strong> - Reichweite und Engagement pro Post</li>
                <li><strong>Team-Workflow</strong> - Entwürfe und Genehmigungen</li>
                <li><strong>KI-Assistent</strong> - Text verbessern, Hashtags vorschlagen</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
