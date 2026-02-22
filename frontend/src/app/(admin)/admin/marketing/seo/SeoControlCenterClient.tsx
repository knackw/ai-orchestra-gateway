'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { FileText, Map, Bot, FileCode, Plus } from 'lucide-react'
import {
  SeoPagesList,
  SeoPageEditor,
  AiCrawlerManager,
  RobotsTxtEditor,
  SitemapPreview,
} from '@/components/admin/seo'
import { type SeoPage, type AiCrawler } from '@/lib/actions/admin/seo'

interface SeoControlCenterClientProps {
  pages: SeoPage[]
  crawlers: AiCrawler[]
  robotsTxt: string
  llmsTxt: string
  canEdit: boolean
  canEditRobots: boolean
  canManageSitemap: boolean
}

export function SeoControlCenterClient({
  pages,
  crawlers,
  robotsTxt,
  llmsTxt,
  canEdit,
  canEditRobots,
  canManageSitemap,
}: SeoControlCenterClientProps) {
  const [activeTab, setActiveTab] = useState('pages')
  const [editorOpen, setEditorOpen] = useState(false)
  const [selectedPage, setSelectedPage] = useState<SeoPage | null>(null)
  const [isNewPage, setIsNewPage] = useState(false)

  const handleEdit = (page: SeoPage) => {
    setSelectedPage(page)
    setIsNewPage(false)
    setEditorOpen(true)
  }

  const handleNew = () => {
    setSelectedPage(null)
    setIsNewPage(true)
    setEditorOpen(true)
  }

  return (
    <>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="pages" className="gap-2">
              <FileText className="h-4 w-4" />
              Meta-Tags
            </TabsTrigger>
            <TabsTrigger value="sitemap" className="gap-2">
              <Map className="h-4 w-4" />
              Sitemap
            </TabsTrigger>
            <TabsTrigger value="crawlers" className="gap-2">
              <Bot className="h-4 w-4" />
              AI Crawler
            </TabsTrigger>
            <TabsTrigger value="files" className="gap-2">
              <FileCode className="h-4 w-4" />
              robots.txt / llms.txt
            </TabsTrigger>
          </TabsList>

          {activeTab === 'pages' && canEdit && (
            <Button onClick={handleNew}>
              <Plus className="h-4 w-4 mr-2" />
              Neue Seite
            </Button>
          )}
        </div>

        {/* Meta Tags Tab */}
        <TabsContent value="pages" className="space-y-4">
          <SeoPagesList pages={pages} onEdit={handleEdit} canEdit={canEdit} />
        </TabsContent>

        {/* Sitemap Tab */}
        <TabsContent value="sitemap" className="space-y-4">
          <SitemapPreview pages={pages} canManage={canManageSitemap} />
        </TabsContent>

        {/* AI Crawlers Tab */}
        <TabsContent value="crawlers" className="space-y-4">
          <AiCrawlerManager crawlers={crawlers} canEdit={canEditRobots} />
        </TabsContent>

        {/* robots.txt / llms.txt Tab */}
        <TabsContent value="files" className="space-y-4">
          <RobotsTxtEditor
            robotsTxt={robotsTxt}
            llmsTxt={llmsTxt}
            canEdit={canEditRobots}
          />
        </TabsContent>
      </Tabs>

      {/* Page Editor Sheet */}
      <SeoPageEditor
        page={selectedPage}
        open={editorOpen}
        onOpenChange={setEditorOpen}
        isNew={isNewPage}
      />
    </>
  )
}
