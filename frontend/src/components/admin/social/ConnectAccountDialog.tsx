'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SocialPlatform } from '@/lib/actions/admin/social-accounts'
import {
  Facebook,
  Linkedin,
  Twitter,
  Instagram,
  MessageCircle,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface ConnectAccountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConnect: (data: {
    platform: SocialPlatform
    account_name: string
    account_id: string
    access_token: string
    profile_image_url?: string
  }) => Promise<void>
}

const PLATFORMS = [
  { value: 'facebook', label: 'Facebook', icon: Facebook },
  { value: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { value: 'x', label: 'X (Twitter)', icon: Twitter },
  { value: 'instagram', label: 'Instagram', icon: Instagram },
  { value: 'threads', label: 'Threads', icon: MessageCircle },
] as const

export function ConnectAccountDialog({
  open,
  onOpenChange,
  onConnect,
}: ConnectAccountDialogProps) {
  const [loading, setLoading] = useState(false)
  const [connectMethod, setConnectMethod] = useState<'oauth' | 'manual'>('oauth')
  const [formData, setFormData] = useState({
    platform: 'facebook' as SocialPlatform,
    account_name: '',
    account_id: '',
    access_token: '',
    profile_image_url: '',
  })

  const handleOAuthConnect = async () => {
    // In production, this would:
    // 1. Open OAuth popup for selected platform
    // 2. Handle OAuth callback
    // 3. Exchange code for access token
    // 4. Get account details from platform API
    // 5. Call onConnect with the data

    // For now, show placeholder message
    alert(
      `OAuth-Integration für ${formData.platform} wird hier implementiert.\n\n` +
        'In der Produktion würde hier:\n' +
        '1. OAuth-Popup geöffnet\n' +
        '2. Autorisierung durchgeführt\n' +
        '3. Access Token erhalten\n' +
        '4. Account-Details abgerufen'
    )
  }

  const handleManualConnect = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await onConnect({
        platform: formData.platform,
        account_name: formData.account_name,
        account_id: formData.account_id,
        access_token: formData.access_token,
        profile_image_url: formData.profile_image_url || undefined,
      })

      // Reset form
      setFormData({
        platform: 'facebook',
        account_name: '',
        account_id: '',
        access_token: '',
        profile_image_url: '',
      })
      onOpenChange(false)
    } finally {
      setLoading(false)
    }
  }

  const selectedPlatform = PLATFORMS.find((p) => p.value === formData.platform)
  const PlatformIcon = selectedPlatform?.icon || Facebook

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Social Media Account verbinden</DialogTitle>
          <DialogDescription>
            Verbinden Sie einen Social Media Account für automatisierte Beiträge
          </DialogDescription>
        </DialogHeader>

        <Tabs value={connectMethod} onValueChange={(v) => setConnectMethod(v as 'oauth' | 'manual')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="oauth">OAuth Verbindung</TabsTrigger>
            <TabsTrigger value="manual">Manuelle Eingabe</TabsTrigger>
          </TabsList>

          <TabsContent value="oauth" className="space-y-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="platform-oauth">Plattform</Label>
                <Select
                  value={formData.platform}
                  onValueChange={(value) =>
                    setFormData({ ...formData, platform: value as SocialPlatform })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Plattform auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {PLATFORMS.map((platform) => {
                      const Icon = platform.icon
                      return (
                        <SelectItem key={platform.value} value={platform.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            {platform.label}
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="border rounded-lg p-6 text-center space-y-4">
                <div className="flex justify-center">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <PlatformIcon className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">
                    {selectedPlatform?.label} verbinden
                  </h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Klicken Sie auf den Button, um den OAuth-Flow zu starten und
                    Ihren {selectedPlatform?.label} Account zu verbinden.
                  </p>
                  <Button onClick={handleOAuthConnect} className="w-full">
                    <PlatformIcon className="mr-2 h-4 w-4" />
                    Mit {selectedPlatform?.label} verbinden
                  </Button>
                </div>
              </div>

              <div className="bg-muted/50 rounded-lg p-4 text-sm">
                <p className="font-medium mb-2">Hinweis:</p>
                <p className="text-muted-foreground">
                  OAuth-Integration ist noch nicht vollständig implementiert. In
                  der Produktion würde hier ein sicherer OAuth 2.0 Flow mit der
                  jeweiligen Plattform durchgeführt.
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="manual">
            <form onSubmit={handleManualConnect}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="platform-manual">Plattform</Label>
                  <Select
                    value={formData.platform}
                    onValueChange={(value) =>
                      setFormData({ ...formData, platform: value as SocialPlatform })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Plattform auswählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {PLATFORMS.map((platform) => {
                        const Icon = platform.icon
                        return (
                          <SelectItem key={platform.value} value={platform.value}>
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4" />
                              {platform.label}
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="account-name">Account Name</Label>
                  <Input
                    id="account-name"
                    value={formData.account_name}
                    onChange={(e) =>
                      setFormData({ ...formData, account_name: e.target.value })
                    }
                    placeholder="z.B. @meinunternehmen"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="account-id">Account ID</Label>
                  <Input
                    id="account-id"
                    value={formData.account_id}
                    onChange={(e) =>
                      setFormData({ ...formData, account_id: e.target.value })
                    }
                    placeholder="Plattform-spezifische ID"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="access-token">Access Token</Label>
                  <Input
                    id="access-token"
                    type="password"
                    value={formData.access_token}
                    onChange={(e) =>
                      setFormData({ ...formData, access_token: e.target.value })
                    }
                    placeholder="Access Token von der Plattform"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Wird verschlüsselt gespeichert
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="profile-image">Profilbild URL (optional)</Label>
                  <Input
                    id="profile-image"
                    type="url"
                    value={formData.profile_image_url}
                    onChange={(e) =>
                      setFormData({ ...formData, profile_image_url: e.target.value })
                    }
                    placeholder="https://example.com/profile.jpg"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Abbrechen
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Wird verbunden...' : 'Account verbinden'}
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
