'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { AccountsList } from '@/components/admin/social/AccountsList'
import { AccountCard } from '@/components/admin/social/AccountCard'
import { ConnectAccountDialog } from '@/components/admin/social/ConnectAccountDialog'
import {
  getSocialAccounts,
  getAccountHealth,
  connectSocialAccount,
  refreshAccountToken,
  disconnectSocialAccount,
  deleteSocialAccount,
  SocialAccount,
  AccountHealth,
  ConnectAccountData,
} from '@/lib/actions/admin/social-accounts'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import {
  Link2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Unplug,
  LayoutGrid,
  List,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function SocialAccountsPage() {
  const router = useRouter()
  const [accounts, setAccounts] = useState<SocialAccount[]>([])
  const [health, setHealth] = useState<AccountHealth | null>(null)
  const [loading, setLoading] = useState(true)
  const [connectDialogOpen, setConnectDialogOpen] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [accountsData, healthData] = await Promise.all([
        getSocialAccounts(),
        getAccountHealth(),
      ])
      setAccounts(accountsData)
      setHealth(healthData)
    } catch (error) {
      toast.error('Fehler beim Laden der Daten')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleConnect = async (data: ConnectAccountData) => {
    const result = await connectSocialAccount(data)

    if (result.success) {
      toast.success('Account erfolgreich verbunden')
      router.refresh()
      await loadData()
    } else {
      toast.error(result.error || 'Fehler beim Verbinden des Accounts')
    }
  }

  const handleRefreshToken = async (id: string) => {
    const result = await refreshAccountToken(id)

    if (result.success) {
      toast.success('Token erfolgreich erneuert')
      router.refresh()
      await loadData()
    } else {
      toast.error(result.error || 'Fehler beim Erneuern des Tokens')
    }
  }

  const handleDisconnect = async (id: string) => {
    if (!confirm('Möchten Sie diesen Account wirklich trennen?')) {
      return
    }

    const result = await disconnectSocialAccount(id)

    if (result.success) {
      toast.success('Account getrennt')
      router.refresh()
      await loadData()
    } else {
      toast.error(result.error || 'Fehler beim Trennen des Accounts')
    }
  }

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        'Möchten Sie diesen Account wirklich permanent löschen? Diese Aktion kann nicht rückgängig gemacht werden.'
      )
    ) {
      return
    }

    const result = await deleteSocialAccount(id)

    if (result.success) {
      toast.success('Account gelöscht')
      router.refresh()
      await loadData()
    } else {
      toast.error(result.error || 'Fehler beim Löschen des Accounts')
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Lädt...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Social Media Accounts"
        description="Verwalten Sie verbundene Social Media Accounts"
        helpPage="social-accounts"
        icon={<Link2 className="h-6 w-6" />}
        actions={
          <Button onClick={() => setConnectDialogOpen(true)}>
            <Link2 className="mr-2 h-4 w-4" />
            Account verbinden
          </Button>
        }
      />

      {/* Health Statistics */}
      {health && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Link2 className="h-8 w-8 text-muted-foreground" />
                <div>
                  <div className="text-2xl font-bold">{health.total}</div>
                  <div className="text-sm text-muted-foreground">Gesamt</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {health.connected}
                  </div>
                  <div className="text-sm text-muted-foreground">Verbunden</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-8 w-8 text-yellow-500" />
                <div>
                  <div className="text-2xl font-bold text-yellow-600">
                    {health.token_expiring}
                  </div>
                  <div className="text-sm text-muted-foreground">Läuft ab</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <XCircle className="h-8 w-8 text-red-500" />
                <div>
                  <div className="text-2xl font-bold text-red-600">
                    {health.token_expired + health.error}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Fehler
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Unplug className="h-8 w-8 text-gray-500" />
                <div>
                  <div className="text-2xl font-bold text-gray-600">
                    {health.disconnected}
                  </div>
                  <div className="text-sm text-muted-foreground">Getrennt</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* View Mode Tabs */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">
            {accounts.length} Account{accounts.length !== 1 ? 's' : ''}
          </Badge>
        </div>
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'list' | 'grid')}>
          <TabsList>
            <TabsTrigger value="list">
              <List className="h-4 w-4 mr-2" />
              Liste
            </TabsTrigger>
            <TabsTrigger value="grid">
              <LayoutGrid className="h-4 w-4 mr-2" />
              Karten
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Accounts Display */}
      <Tabs value={viewMode} className="space-y-4">
        <TabsContent value="list" className="m-0">
          <AccountsList
            accounts={accounts}
            onRefreshToken={handleRefreshToken}
            onDisconnect={handleDisconnect}
            onDelete={handleDelete}
          />
        </TabsContent>
        <TabsContent value="grid" className="m-0">
          {accounts.length === 0 ? (
            <div className="text-center py-12 border rounded-lg">
              <p className="text-muted-foreground">
                Keine Social Media Accounts verbunden.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {accounts.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onRefreshToken={handleRefreshToken}
                  onDisconnect={handleDisconnect}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Connect Dialog */}
      <ConnectAccountDialog
        open={connectDialogOpen}
        onOpenChange={setConnectDialogOpen}
        onConnect={handleConnect}
      />
    </div>
  )
}
