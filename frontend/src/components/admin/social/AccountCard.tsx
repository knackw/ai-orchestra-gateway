'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SocialAccount, AccountStatus } from '@/lib/actions/admin/social-accounts'
import { formatDistanceToNow } from 'date-fns'
import { de } from 'date-fns/locale'
import {
  Facebook,
  Linkedin,
  Twitter,
  Instagram,
  MessageCircle,
  RefreshCw,
  Unplug,
} from 'lucide-react'

interface AccountCardProps {
  account: SocialAccount
  onRefreshToken: (id: string) => void
  onDisconnect: (id: string) => void
}

function getPlatformIcon(platform: string) {
  const iconClass = 'h-6 w-6'
  switch (platform) {
    case 'facebook':
      return <Facebook className={iconClass} />
    case 'linkedin':
      return <Linkedin className={iconClass} />
    case 'x':
      return <Twitter className={iconClass} />
    case 'instagram':
      return <Instagram className={iconClass} />
    case 'threads':
      return <MessageCircle className={iconClass} />
    default:
      return null
  }
}

function getPlatformName(platform: string) {
  switch (platform) {
    case 'facebook':
      return 'Facebook'
    case 'linkedin':
      return 'LinkedIn'
    case 'x':
      return 'X (Twitter)'
    case 'instagram':
      return 'Instagram'
    case 'threads':
      return 'Threads'
    default:
      return platform
  }
}

function getStatusBadge(status: AccountStatus) {
  switch (status) {
    case 'connected':
      return (
        <Badge variant="default" className="bg-green-600 hover:bg-green-700">
          Verbunden
        </Badge>
      )
    case 'token_expiring':
      return (
        <Badge variant="default" className="bg-yellow-600 hover:bg-yellow-700">
          Token läuft ab
        </Badge>
      )
    case 'token_expired':
      return <Badge variant="destructive">Token abgelaufen</Badge>
    case 'error':
      return <Badge variant="destructive">Fehler</Badge>
    case 'disconnected':
      return <Badge variant="secondary">Getrennt</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export function AccountCard({
  account,
  onRefreshToken,
  onDisconnect,
}: AccountCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {getPlatformIcon(account.platform)}
            <div>
              <h3 className="font-semibold">{getPlatformName(account.platform)}</h3>
              <p className="text-sm text-muted-foreground">
                {account.account_name}
              </p>
            </div>
          </div>
          {getStatusBadge(account.status)}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {account.profile_image_url && (
            <div className="flex items-center gap-3">
              <img
                src={account.profile_image_url}
                alt={account.account_name}
                className="h-12 w-12 rounded-full"
              />
              <div>
                <div className="font-medium">{account.account_name}</div>
                <div className="text-sm text-muted-foreground">
                  ID: {account.account_id}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Letzte Aktivität</p>
              <p className="font-medium">
                {account.last_activity
                  ? formatDistanceToNow(new Date(account.last_activity), {
                      addSuffix: true,
                      locale: de,
                    })
                  : 'Nie'}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Token Ablauf</p>
              <p className="font-medium">
                {account.token_expires_at
                  ? formatDistanceToNow(new Date(account.token_expires_at), {
                      addSuffix: true,
                      locale: de,
                    })
                  : 'Kein Ablauf'}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onRefreshToken(account.id)}
              disabled={account.status === 'disconnected'}
              className="flex-1"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Token erneuern
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDisconnect(account.id)}
              disabled={account.status === 'disconnected'}
              className="flex-1"
            >
              <Unplug className="mr-2 h-4 w-4" />
              Trennen
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
