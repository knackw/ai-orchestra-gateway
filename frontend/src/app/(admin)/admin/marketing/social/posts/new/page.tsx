import { getSocialAccounts } from '@/lib/actions/admin/social'
import { PostEditor } from '@/components/admin/social/PostEditor'
import { AdminPageHeaderClient } from '@/components/admin/AdminPageHeaderClient'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FilePlus, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { hasMarketingPermission } from '@/lib/actions/admin/marketing-permissions'
import { redirect } from 'next/navigation'

export default async function NewPostPage() {
  const canCreate = await hasMarketingPermission('social_create_draft')

  if (!canCreate) {
    redirect('/admin/marketing/social')
  }

  // Get social accounts
  const accounts = await getSocialAccounts()

  // If no accounts exist, show message
  if (accounts.length === 0) {
    return (
      <div className="space-y-6">
        <AdminPageHeaderClient
          title="Neuer Post"
          description="Erstellen Sie einen neuen Social Media Post"
          helpPage="marketing-social-posts"
          icon={<FilePlus className="h-6 w-6" />}
        />

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertCircle className="h-8 w-8 text-yellow-500" />
              <div>
                <CardTitle>Keine Social Media Accounts verbunden</CardTitle>
                <CardDescription>
                  Sie müssen zuerst mindestens einen Social Media Account verbinden,
                  bevor Sie Posts erstellen können.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Link href="/admin/marketing/social">
              <Button>
                Accounts verbinden
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Use the first active account by default
  const defaultAccount = accounts.find(a => a.is_active) || accounts[0]

  return (
    <div className="space-y-6">
      <AdminPageHeaderClient
        title="Neuer Post"
        description="Erstellen Sie einen neuen Social Media Post"
        helpPage="marketing-social-posts"
        icon={<FilePlus className="h-6 w-6" />}
      />

      <PostEditor accountId={defaultAccount.id} />
    </div>
  )
}
