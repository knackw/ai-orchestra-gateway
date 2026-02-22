'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, Clock, Filter, X } from 'lucide-react'
import { ApprovalQueue } from '@/components/admin/social/ApprovalQueue'
import { ApprovalDialog } from '@/components/admin/social/ApprovalDialog'
import { ApprovalHistory } from '@/components/admin/social/ApprovalHistory'
import {
  getPostsByApprovalStatus,
  approvePost,
  rejectPost,
  getApprovalHistory,
  getPostCreators,
  type SocialPost,
  type PostHistoryEntry,
} from '@/lib/actions/admin/social'
import { hasMarketingPermission } from '@/lib/actions/admin/marketing-permissions'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface Creator {
  id: string
  email: string
  full_name: string | null
}

export default function SocialApprovalsPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending')
  const [posts, setPosts] = useState<SocialPost[]>([])
  const [filteredPosts, setFilteredPosts] = useState<SocialPost[]>([])
  const [creators, setCreators] = useState<Creator[]>([])
  const [loading, setLoading] = useState(true)
  const [canApprove, setCanApprove] = useState(false)

  // Filter states
  const [showFilters, setShowFilters] = useState(false)
  const [selectedCreator, setSelectedCreator] = useState<string>('')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')

  // Dialog states
  const [selectedPost, setSelectedPost] = useState<SocialPost | null>(null)
  const [showApprovalDialog, setShowApprovalDialog] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [showHistoryDialog, setShowHistoryDialog] = useState(false)
  const [postHistory, setPostHistory] = useState<PostHistoryEntry[]>([])

  // Load initial data
  useEffect(() => {
    loadData()
    checkPermissions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  // Apply filters
  useEffect(() => {
    applyFilters()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts, selectedCreator, startDate, endDate])

  const checkPermissions = async () => {
    const canPublish = await hasMarketingPermission('social_publish')
    setCanApprove(canPublish)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [postsData, creatorsData] = await Promise.all([
        getPostsByApprovalStatus(activeTab),
        getPostCreators(),
      ])
      setPosts(postsData)
      setCreators(creatorsData)
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Fehler beim Laden der Daten')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...posts]

    if (selectedCreator) {
      filtered = filtered.filter((post) => post.created_by === selectedCreator)
    }

    if (startDate) {
      filtered = filtered.filter((post) => new Date(post.created_at) >= new Date(startDate))
    }

    if (endDate) {
      filtered = filtered.filter((post) => new Date(post.created_at) <= new Date(endDate))
    }

    setFilteredPosts(filtered)
  }

  const clearFilters = () => {
    setSelectedCreator('')
    setStartDate('')
    setEndDate('')
  }

  const handleViewPost = async (post: SocialPost) => {
    setSelectedPost(post)
    try {
      const history = await getApprovalHistory(post.id)
      setPostHistory(history)
      setShowHistoryDialog(true)
    } catch (error) {
      console.error('Error loading history:', error)
      toast.error('Fehler beim Laden des Verlaufs')
    }
  }

  const handleApproveClick = (post: SocialPost) => {
    setSelectedPost(post)
    setShowApprovalDialog(true)
  }

  const handleRejectClick = (post: SocialPost) => {
    setSelectedPost(post)
    setShowApprovalDialog(true)
  }

  const handleApprove = async (postId: string, comment?: string) => {
    try {
      await approvePost(postId, comment)
      await loadData()
      router.refresh()
    } catch (error) {
      console.error('Error approving post:', error)
      throw error
    }
  }

  const handleReject = async (postId: string, comment: string) => {
    try {
      await rejectPost(postId, comment)
      await loadData()
      router.refresh()
    } catch (error) {
      console.error('Error rejecting post:', error)
      throw error
    }
  }

  const getTabStats = (status: 'pending' | 'approved' | 'rejected') => {
    return posts.filter((p) => p.approval_status === status).length
  }

  const hasActiveFilters = selectedCreator || startDate || endDate

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Post Genehmigungen</h1>
        <p className="text-muted-foreground mt-2">
          Prüfen und genehmigen Sie Social Media Posts vor der Veröffentlichung
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ausstehend</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTabStats('pending')}</div>
            <p className="text-xs text-muted-foreground">Posts warten auf Genehmigung</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Genehmigt</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTabStats('approved')}</div>
            <p className="text-xs text-muted-foreground">Posts zur Veröffentlichung freigegeben</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Abgelehnt</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTabStats('rejected')}</div>
            <p className="text-xs text-muted-foreground">Posts wurden abgelehnt</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Filter</CardTitle>
              <CardDescription>Posts nach Ersteller und Datum filtern</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              {showFilters ? 'Ausblenden' : 'Anzeigen'}
            </Button>
          </div>
        </CardHeader>
        {showFilters && (
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="creator">Ersteller</Label>
                <Select value={selectedCreator} onValueChange={setSelectedCreator}>
                  <SelectTrigger id="creator">
                    <SelectValue placeholder="Alle Ersteller" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Alle Ersteller</SelectItem>
                    {creators.map((creator) => (
                      <SelectItem key={creator.id} value={creator.id}>
                        {creator.full_name || creator.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="startDate">Von Datum</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">Bis Datum</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex items-center gap-2 mt-4">
                <Badge variant="secondary">
                  {filteredPosts.length} von {posts.length} Posts
                </Badge>
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="h-3 w-3 mr-1" />
                  Filter zurücksetzen
                </Button>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Tabs with Posts */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as typeof activeTab)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="h-4 w-4" />
            Ausstehend
            {getTabStats('pending') > 0 && (
              <Badge variant="secondary" className="ml-2">
                {getTabStats('pending')}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved" className="gap-2">
            <CheckCircle className="h-4 w-4" />
            Genehmigt
          </TabsTrigger>
          <TabsTrigger value="rejected" className="gap-2">
            <XCircle className="h-4 w-4" />
            Abgelehnt
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {loading ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Lädt...</p>
              </CardContent>
            </Card>
          ) : (
            <ApprovalQueue
              posts={filteredPosts}
              canApprove={canApprove}
              onView={handleViewPost}
              onApprove={handleApproveClick}
              onReject={handleRejectClick}
            />
          )}
        </TabsContent>

        <TabsContent value="approved" className="mt-6">
          {loading ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Lädt...</p>
              </CardContent>
            </Card>
          ) : (
            <ApprovalQueue
              posts={filteredPosts}
              canApprove={false}
              onView={handleViewPost}
              onApprove={handleApproveClick}
              onReject={handleRejectClick}
            />
          )}
        </TabsContent>

        <TabsContent value="rejected" className="mt-6">
          {loading ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Lädt...</p>
              </CardContent>
            </Card>
          ) : (
            <ApprovalQueue
              posts={filteredPosts}
              canApprove={false}
              onView={handleViewPost}
              onApprove={handleApproveClick}
              onReject={handleRejectClick}
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Approval Dialog */}
      <ApprovalDialog
        post={selectedPost}
        open={showApprovalDialog}
        onOpenChange={setShowApprovalDialog}
        onApprove={handleApprove}
        onReject={handleReject}
      />

      {/* History Dialog */}
      {selectedPost && (
        <ApprovalHistory
          entries={postHistory}
        />
      )}
    </div>
  )
}
