'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import {
  Search,
  Shield,
  Users,
  Settings,
  Eye,
  Edit,
  BarChart3,
  Globe,
  Share2,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import {
  getMarketingRoles,
  getUsersWithPermissions,
  grantMarketingRole,
  updateMarketingPermissions,
  revokeMarketingPermissions,
  type MarketingRole,
  type UserWithPermission,
  type PermissionKey,
} from '@/lib/actions/admin/marketing-permissions'

// Permission groups for UI organization
const PERMISSION_GROUPS = {
  analytics: {
    label: 'Analytics',
    icon: BarChart3,
    permissions: [
      { key: 'analytics_view' as PermissionKey, label: 'Ansehen', description: 'Analytics Dashboard anzeigen' },
      { key: 'analytics_export' as PermissionKey, label: 'Exportieren', description: 'Daten als CSV/JSON exportieren' },
    ],
  },
  seo: {
    label: 'SEO',
    icon: Globe,
    permissions: [
      { key: 'seo_view' as PermissionKey, label: 'Ansehen', description: 'SEO Dashboard anzeigen' },
      { key: 'seo_edit' as PermissionKey, label: 'Bearbeiten', description: 'Meta-Tags und Einstellungen bearbeiten' },
      { key: 'seo_sitemap_manage' as PermissionKey, label: 'Sitemap', description: 'Sitemap verwalten' },
      { key: 'seo_robots_edit' as PermissionKey, label: 'Robots.txt', description: 'Robots.txt bearbeiten' },
    ],
  },
  social: {
    label: 'Social Media',
    icon: Share2,
    permissions: [
      { key: 'social_view' as PermissionKey, label: 'Ansehen', description: 'Social Dashboard anzeigen' },
      { key: 'social_create_draft' as PermissionKey, label: 'Entwürfe erstellen', description: 'Beiträge entwerfen' },
      { key: 'social_publish' as PermissionKey, label: 'Veröffentlichen', description: 'Beiträge veröffentlichen' },
      { key: 'social_schedule' as PermissionKey, label: 'Planen', description: 'Beiträge planen' },
      { key: 'social_manage_accounts' as PermissionKey, label: 'Accounts verwalten', description: 'Social Media Konten verwalten' },
      { key: 'social_analytics_view' as PermissionKey, label: 'Analytics', description: 'Social Media Analytics anzeigen' },
    ],
  },
}

// Role badge colors
const ROLE_COLORS: Record<string, string> = {
  marketing_admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  marketing_viewer: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  content_creator: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  social_manager: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  seo_manager: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  custom: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
}

const ROLE_LABELS: Record<string, string> = {
  marketing_admin: 'Marketing Admin',
  marketing_viewer: 'Nur Ansehen',
  content_creator: 'Content Creator',
  social_manager: 'Social Manager',
  seo_manager: 'SEO Manager',
  custom: 'Benutzerdefiniert',
}

export default function MarketingPermissionsPage() {
  const [users, setUsers] = useState<UserWithPermission[]>([])
  const [roles, setRoles] = useState<MarketingRole[]>([])
  const [filteredUsers, setFilteredUsers] = useState<UserWithPermission[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set())
  const [editingUser, setEditingUser] = useState<UserWithPermission | null>(null)
  const [bulkRoleDialogOpen, setBulkRoleDialogOpen] = useState(false)
  const [selectedBulkRole, setSelectedBulkRole] = useState<string>('')

  const loadData = useCallback(async () => {
    try {
      const [usersData, rolesData] = await Promise.all([
        getUsersWithPermissions(),
        getMarketingRoles(),
      ])
      setUsers(usersData)
      setRoles(rolesData)
    } catch (error) {
      toast.error('Fehler beim Laden der Daten')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    let filtered = [...users]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (u) =>
          u.email.toLowerCase().includes(query) ||
          u.full_name?.toLowerCase().includes(query)
      )
    }

    if (roleFilter !== 'all') {
      if (roleFilter === 'none') {
        filtered = filtered.filter((u) => !u.permissions)
      } else {
        filtered = filtered.filter((u) => u.role_name === roleFilter)
      }
    }

    setFilteredUsers(filtered)
  }, [users, searchQuery, roleFilter])

  const handleGrantRole = async (userId: string, roleName: string) => {
    try {
      const result = await grantMarketingRole(userId, roleName)
      if (result.success) {
        toast.success('Rolle zugewiesen')
        loadData()
      } else {
        toast.error(result.error || 'Fehler beim Zuweisen der Rolle')
      }
    } catch (error) {
      toast.error('Fehler beim Zuweisen der Rolle')
      console.error(error)
    }
  }

  const handleUpdatePermissions = async (
    userId: string,
    permissions: Partial<Record<PermissionKey, boolean>>
  ) => {
    try {
      const result = await updateMarketingPermissions(userId, permissions)
      if (result.success) {
        toast.success('Berechtigungen aktualisiert')
        loadData()
        setEditingUser(null)
      } else {
        toast.error(result.error || 'Fehler beim Aktualisieren')
      }
    } catch (error) {
      toast.error('Fehler beim Aktualisieren')
      console.error(error)
    }
  }

  const handleRevokePermissions = async (userId: string) => {
    if (!confirm('Möchten Sie alle Marketing-Berechtigungen für diesen Benutzer entfernen?')) {
      return
    }

    try {
      const result = await revokeMarketingPermissions(userId)
      if (result.success) {
        toast.success('Berechtigungen entfernt')
        loadData()
      } else {
        toast.error(result.error || 'Fehler beim Entfernen')
      }
    } catch (error) {
      toast.error('Fehler beim Entfernen')
      console.error(error)
    }
  }

  const handleBulkAssign = async () => {
    if (!selectedBulkRole || selectedUsers.size === 0) return

    try {
      const promises = Array.from(selectedUsers).map((userId) =>
        grantMarketingRole(userId, selectedBulkRole)
      )
      await Promise.all(promises)
      toast.success(`Rolle für ${selectedUsers.size} Benutzer zugewiesen`)
      setSelectedUsers(new Set())
      setBulkRoleDialogOpen(false)
      loadData()
    } catch (error) {
      toast.error('Fehler bei der Massenzuweisung')
      console.error(error)
    }
  }

  const toggleUserSelection = (userId: string) => {
    const newSelection = new Set(selectedUsers)
    if (newSelection.has(userId)) {
      newSelection.delete(userId)
    } else {
      newSelection.add(userId)
    }
    setSelectedUsers(newSelection)
  }

  const toggleAllUsers = () => {
    if (selectedUsers.size === filteredUsers.length) {
      setSelectedUsers(new Set())
    } else {
      setSelectedUsers(new Set(filteredUsers.map((u) => u.user_id)))
    }
  }

  // Stats
  const stats = {
    total: users.length,
    withPermissions: users.filter((u) => u.permissions).length,
    admins: users.filter((u) => u.role_name === 'marketing_admin').length,
    viewers: users.filter((u) => u.role_name === 'marketing_viewer').length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Lädt...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Marketing-Berechtigungen"
        description="Verwalten Sie Berechtigungen für Analytics, SEO und Social Media"
        helpPage="marketing-permissions"
        icon={<Shield className="h-6 w-6" />}
        actions={
          selectedUsers.size > 0 && (
            <Button onClick={() => setBulkRoleDialogOpen(true)}>
              <Users className="mr-2 h-4 w-4" />
              {selectedUsers.size} Benutzer zuweisen
            </Button>
          )
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-muted-foreground">Gesamt</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <UserCheck className="h-8 w-8 text-green-500" />
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.withPermissions}</div>
                <div className="text-sm text-muted-foreground">Mit Berechtigung</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-purple-500" />
              <div>
                <div className="text-2xl font-bold text-purple-600">{stats.admins}</div>
                <div className="text-sm text-muted-foreground">Admins</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Eye className="h-8 w-8 text-gray-500" />
              <div>
                <div className="text-2xl font-bold">{stats.viewers}</div>
                <div className="text-sm text-muted-foreground">Nur Ansehen</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Suche nach Email oder Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Rolle filtern" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Rollen</SelectItem>
            <SelectItem value="none">Keine Berechtigung</SelectItem>
            {roles.map((role) => (
              <SelectItem key={role.id} value={role.name}>
                {ROLE_LABELS[role.name] || role.name}
              </SelectItem>
            ))}
            <SelectItem value="custom">Benutzerdefiniert</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results Badge */}
      <div className="flex items-center gap-2">
        <Badge variant="secondary">
          {filteredUsers.length} von {users.length} Benutzern
        </Badge>
        {selectedUsers.size > 0 && (
          <Badge variant="default">{selectedUsers.size} ausgewählt</Badge>
        )}
      </div>

      {/* Users Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selectedUsers.size === filteredUsers.length && filteredUsers.length > 0}
                  onCheckedChange={toggleAllUsers}
                />
              </TableHead>
              <TableHead>Benutzer</TableHead>
              <TableHead>Rolle</TableHead>
              <TableHead>Analytics</TableHead>
              <TableHead>SEO</TableHead>
              <TableHead>Social</TableHead>
              <TableHead className="text-right">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow key={user.user_id}>
                <TableCell>
                  <Checkbox
                    checked={selectedUsers.has(user.user_id)}
                    onCheckedChange={() => toggleUserSelection(user.user_id)}
                  />
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{user.full_name || 'Unbekannt'}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                  </div>
                </TableCell>
                <TableCell>
                  {user.role_name ? (
                    <Badge className={ROLE_COLORS[user.role_name] || ROLE_COLORS.custom}>
                      {ROLE_LABELS[user.role_name] || user.role_name}
                    </Badge>
                  ) : (
                    <Badge variant="outline">Keine</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <PermissionIndicator
                    hasView={user.permissions?.analytics_view}
                    hasEdit={user.permissions?.analytics_export}
                    viewLabel="Ansehen"
                    editLabel="Export"
                  />
                </TableCell>
                <TableCell>
                  <PermissionIndicator
                    hasView={user.permissions?.seo_view}
                    hasEdit={user.permissions?.seo_edit}
                    viewLabel="Ansehen"
                    editLabel="Bearbeiten"
                  />
                </TableCell>
                <TableCell>
                  <PermissionIndicator
                    hasView={user.permissions?.social_view}
                    hasEdit={user.permissions?.social_publish}
                    viewLabel="Ansehen"
                    editLabel="Publish"
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Select
                      value={user.role_name || ''}
                      onValueChange={(value) => handleGrantRole(user.user_id, value)}
                    >
                      <SelectTrigger className="w-[160px]">
                        <SelectValue placeholder="Rolle zuweisen" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem key={role.id} value={role.name}>
                            {ROLE_LABELS[role.name] || role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setEditingUser(user)}
                      title="Berechtigungen bearbeiten"
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                    {user.permissions && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleRevokePermissions(user.user_id)}
                        title="Berechtigungen entfernen"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filteredUsers.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Keine Benutzer gefunden
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Edit Permissions Dialog */}
      {editingUser && (
        <EditPermissionsDialog
          user={editingUser}
          open={true}
          onOpenChange={() => setEditingUser(null)}
          onSave={handleUpdatePermissions}
        />
      )}

      {/* Bulk Role Assignment Dialog */}
      <Dialog open={bulkRoleDialogOpen} onOpenChange={setBulkRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Massenzuweisung</DialogTitle>
            <DialogDescription>
              Weisen Sie {selectedUsers.size} Benutzern eine Rolle zu.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Rolle auswählen</Label>
              <Select value={selectedBulkRole} onValueChange={setSelectedBulkRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Rolle wählen..." />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={role.name}>
                      <div className="flex flex-col">
                        <span>{ROLE_LABELS[role.name] || role.name}</span>
                        {role.description && (
                          <span className="text-xs text-muted-foreground">
                            {role.description}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkRoleDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleBulkAssign} disabled={!selectedBulkRole}>
              Zuweisen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Permission indicator component
function PermissionIndicator({
  hasView,
  hasEdit,
  viewLabel,
  editLabel,
}: {
  hasView?: boolean
  hasEdit?: boolean
  viewLabel: string
  editLabel: string
}) {
  if (!hasView && !hasEdit) {
    return <UserX className="h-4 w-4 text-gray-400" />
  }

  return (
    <div className="flex items-center gap-1">
      {hasView && (
        <Badge variant="outline" className="text-xs px-1.5">
          <Eye className="h-3 w-3 mr-1" />
          {viewLabel}
        </Badge>
      )}
      {hasEdit && (
        <Badge variant="outline" className="text-xs px-1.5">
          <Edit className="h-3 w-3 mr-1" />
          {editLabel}
        </Badge>
      )}
    </div>
  )
}

// Edit Permissions Dialog Component
interface EditPermissionsDialogProps {
  user: UserWithPermission
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (userId: string, permissions: Partial<Record<PermissionKey, boolean>>) => void
}

function EditPermissionsDialog({
  user,
  open,
  onOpenChange,
  onSave,
}: EditPermissionsDialogProps) {
  const [permissions, setPermissions] = useState<Record<PermissionKey, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    Object.values(PERMISSION_GROUPS).forEach((group) => {
      group.permissions.forEach((perm) => {
        initial[perm.key] = user.permissions?.[perm.key] || false
      })
    })
    return initial as Record<PermissionKey, boolean>
  })

  const togglePermission = (key: PermissionKey) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handleSave = () => {
    onSave(user.user_id, permissions)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Berechtigungen bearbeiten</DialogTitle>
          <DialogDescription>
            Berechtigungen für {user.full_name || user.email} anpassen
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4 max-h-[60vh] overflow-y-auto">
          {Object.entries(PERMISSION_GROUPS).map(([groupKey, group]) => {
            const Icon = group.icon
            return (
              <Card key={groupKey}>
                <CardHeader className="py-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Icon className="h-5 w-5" />
                    {group.label}
                  </CardTitle>
                </CardHeader>
                <CardContent className="py-3">
                  <div className="grid grid-cols-2 gap-4">
                    {group.permissions.map((perm) => (
                      <div
                        key={perm.key}
                        className="flex items-start space-x-3 p-2 rounded-lg hover:bg-muted/50"
                      >
                        <Checkbox
                          id={perm.key}
                          checked={permissions[perm.key]}
                          onCheckedChange={() => togglePermission(perm.key)}
                        />
                        <div className="grid gap-0.5 leading-none">
                          <Label
                            htmlFor={perm.key}
                            className="text-sm font-medium cursor-pointer"
                          >
                            {perm.label}
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            {perm.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleSave}>Speichern</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
