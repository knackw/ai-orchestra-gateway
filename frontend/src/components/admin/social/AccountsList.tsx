'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreVertical, RefreshCw, Unplug, Trash2 } from 'lucide-react'
import { SocialAccount, AccountStatus } from '@/lib/actions/admin/social-accounts'
import { formatDistanceToNow } from 'date-fns'
import { de } from 'date-fns/locale'
import {
  Facebook,
  Linkedin,
  Twitter,
  Instagram,
  MessageCircle,
} from 'lucide-react'

interface AccountsListProps {
  accounts: SocialAccount[]
  onRefreshToken: (id: string) => void
  onDisconnect: (id: string) => void
  onDelete: (id: string) => void
}

function getPlatformIcon(platform: string) {
  const iconClass = 'h-5 w-5'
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
      return (
        <Badge variant="destructive">
          Token abgelaufen
        </Badge>
      )
    case 'error':
      return (
        <Badge variant="destructive">
          Fehler
        </Badge>
      )
    case 'disconnected':
      return (
        <Badge variant="secondary">
          Getrennt
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export function AccountsList({
  accounts,
  onRefreshToken,
  onDisconnect,
  onDelete,
}: AccountsListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleAction = async (id: string, action: () => void) => {
    setLoadingId(id)
    try {
      await action()
    } finally {
      setLoadingId(null)
    }
  }

  if (accounts.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg">
        <p className="text-muted-foreground">
          Keine Social Media Accounts verbunden.
        </p>
      </div>
    )
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Plattform</TableHead>
            <TableHead>Account</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Letzte Aktivität</TableHead>
            <TableHead>Token Ablauf</TableHead>
            <TableHead className="text-right">Aktionen</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {accounts.map((account) => (
            <TableRow key={account.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  {getPlatformIcon(account.platform)}
                  <span className="font-medium">
                    {getPlatformName(account.platform)}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {account.profile_image_url && (
                    <img
                      src={account.profile_image_url}
                      alt={account.account_name}
                      className="h-8 w-8 rounded-full"
                    />
                  )}
                  <div>
                    <div className="font-medium">{account.account_name}</div>
                    <div className="text-sm text-muted-foreground">
                      ID: {account.account_id}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell>{getStatusBadge(account.status)}</TableCell>
              <TableCell>
                {account.last_activity ? (
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(account.last_activity), {
                      addSuffix: true,
                      locale: de,
                    })}
                  </span>
                ) : (
                  <span className="text-sm text-muted-foreground">
                    Nie
                  </span>
                )}
              </TableCell>
              <TableCell>
                {account.token_expires_at ? (
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(account.token_expires_at), {
                      addSuffix: true,
                      locale: de,
                    })}
                  </span>
                ) : (
                  <span className="text-sm text-muted-foreground">
                    Kein Ablauf
                  </span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={loadingId === account.id}
                    >
                      <MoreVertical className="h-4 w-4" />
                      <span className="sr-only">Aktionen</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() =>
                        handleAction(account.id, () =>
                          onRefreshToken(account.id)
                        )
                      }
                      disabled={account.status === 'disconnected'}
                    >
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Token erneuern
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        handleAction(account.id, () =>
                          onDisconnect(account.id)
                        )
                      }
                      disabled={account.status === 'disconnected'}
                    >
                      <Unplug className="mr-2 h-4 w-4" />
                      Trennen
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        handleAction(account.id, () => onDelete(account.id))
                      }
                      className="text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Löschen
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
