'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FileText, Share2, Map, Twitter, Eye } from 'lucide-react'
import { type SeoPage, createSeoPage, updateSeoPage } from '@/lib/actions/admin/seo'
import { toast } from 'sonner'
import { SerpPreview } from './SerpPreview'

interface SeoPageEditorProps {
  page: SeoPage | null
  open: boolean
  onOpenChange: (open: boolean) => void
  isNew?: boolean
}

export function SeoPageEditor({ page, open, onOpenChange, isNew = false }: SeoPageEditorProps) {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('meta')
  const [formData, setFormData] = useState<Partial<SeoPage>>({
    path: page?.path || '',
    page_type: page?.page_type || 'page',
    meta_title: page?.meta_title || '',
    meta_description: page?.meta_description || '',
    meta_keywords: page?.meta_keywords || '',
    canonical_url: page?.canonical_url || '',
    robots: page?.robots || 'index, follow',
    og_title: page?.og_title || '',
    og_description: page?.og_description || '',
    og_image: page?.og_image || '',
    og_type: page?.og_type || 'website',
    twitter_card: page?.twitter_card || 'summary_large_image',
    twitter_title: page?.twitter_title || '',
    twitter_description: page?.twitter_description || '',
    twitter_image: page?.twitter_image || '',
    sitemap_include: page?.sitemap_include ?? true,
    sitemap_priority: page?.sitemap_priority ?? 0.5,
    sitemap_changefreq: page?.sitemap_changefreq || 'weekly',
    custom_head_tags: page?.custom_head_tags || '',
  })

  const handleChange = (field: string, value: string | boolean | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!formData.path) {
      toast.error('Pfad ist erforderlich')
      return
    }

    setIsSaving(true)
    try {
      if (isNew) {
        await createSeoPage(formData)
        toast.success('SEO-Seite erstellt')
      } else if (page?.id) {
        await updateSeoPage(page.id, formData)
        toast.success('SEO-Seite aktualisiert')
      }
      onOpenChange(false)
      router.refresh()
    } catch (error) {
      toast.error('Fehler beim Speichern')
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  const getTitleLength = () => (formData.meta_title || '').length
  const getDescriptionLength = () => (formData.meta_description || '').length

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {isNew ? 'Neue SEO-Seite' : `SEO bearbeiten: ${page?.path}`}
          </SheetTitle>
          <SheetDescription>
            Meta-Tags, Open Graph, Twitter Cards und Sitemap-Einstellungen
          </SheetDescription>
        </SheetHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="meta" className="text-xs">
              <FileText className="h-4 w-4 mr-1" />
              Meta
            </TabsTrigger>
            <TabsTrigger value="og" className="text-xs">
              <Share2 className="h-4 w-4 mr-1" />
              OG
            </TabsTrigger>
            <TabsTrigger value="twitter" className="text-xs">
              <Twitter className="h-4 w-4 mr-1" />
              Twitter
            </TabsTrigger>
            <TabsTrigger value="sitemap" className="text-xs">
              <Map className="h-4 w-4 mr-1" />
              Sitemap
            </TabsTrigger>
            <TabsTrigger value="preview" className="text-xs">
              <Eye className="h-4 w-4 mr-1" />
              Vorschau
            </TabsTrigger>
          </TabsList>

          {/* Meta Tags Tab */}
          <TabsContent value="meta" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="path">URL-Pfad *</Label>
              <Input
                id="path"
                value={formData.path}
                onChange={(e) => handleChange('path', e.target.value)}
                placeholder="/beispiel-seite"
                disabled={!isNew}
              />
              <p className="text-xs text-muted-foreground">
                Der Pfad der Seite, z.B. /pricing oder /blog/artikel
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="meta_title">Meta Title</Label>
                <Badge variant={getTitleLength() > 60 ? 'destructive' : 'secondary'}>
                  {getTitleLength()}/60
                </Badge>
              </div>
              <Input
                id="meta_title"
                value={formData.meta_title || ''}
                onChange={(e) => handleChange('meta_title', e.target.value)}
                placeholder="Seitentitel für Suchmaschinen"
              />
              {getTitleLength() > 60 && (
                <p className="text-xs text-destructive">
                  Titel ist zu lang (max. 60 Zeichen empfohlen)
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="meta_description">Meta Description</Label>
                <Badge variant={getDescriptionLength() > 160 ? 'destructive' : 'secondary'}>
                  {getDescriptionLength()}/160
                </Badge>
              </div>
              <Textarea
                id="meta_description"
                value={formData.meta_description || ''}
                onChange={(e) => handleChange('meta_description', e.target.value)}
                placeholder="Kurze Beschreibung für Suchmaschinen"
                rows={3}
              />
              {getDescriptionLength() > 160 && (
                <p className="text-xs text-destructive">
                  Beschreibung ist zu lang (max. 160 Zeichen empfohlen)
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="meta_keywords">Meta Keywords (optional)</Label>
              <Input
                id="meta_keywords"
                value={formData.meta_keywords || ''}
                onChange={(e) => handleChange('meta_keywords', e.target.value)}
                placeholder="keyword1, keyword2, keyword3"
              />
              <p className="text-xs text-muted-foreground">
                Kommagetrennte Liste (weniger wichtig für moderne SEO)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="canonical_url">Canonical URL (optional)</Label>
              <Input
                id="canonical_url"
                value={formData.canonical_url || ''}
                onChange={(e) => handleChange('canonical_url', e.target.value)}
                placeholder="https://kihub.app/original-seite"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="robots">Robots</Label>
              <Select
                value={formData.robots}
                onValueChange={(value) => handleChange('robots', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="index, follow">index, follow (Standard)</SelectItem>
                  <SelectItem value="noindex, follow">noindex, follow</SelectItem>
                  <SelectItem value="index, nofollow">index, nofollow</SelectItem>
                  <SelectItem value="noindex, nofollow">noindex, nofollow</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          {/* Open Graph Tab */}
          <TabsContent value="og" className="space-y-4 mt-4">
            <p className="text-sm text-muted-foreground">
              Open Graph Tags werden verwendet, wenn Ihre Seite auf Facebook, LinkedIn etc. geteilt wird.
            </p>

            <div className="space-y-2">
              <Label htmlFor="og_title">OG Title</Label>
              <Input
                id="og_title"
                value={formData.og_title || ''}
                onChange={(e) => handleChange('og_title', e.target.value)}
                placeholder="Leer = Meta Title verwenden"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="og_description">OG Description</Label>
              <Textarea
                id="og_description"
                value={formData.og_description || ''}
                onChange={(e) => handleChange('og_description', e.target.value)}
                placeholder="Leer = Meta Description verwenden"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="og_image">OG Image URL</Label>
              <Input
                id="og_image"
                value={formData.og_image || ''}
                onChange={(e) => handleChange('og_image', e.target.value)}
                placeholder="https://kihub.app/og-image.png"
              />
              <p className="text-xs text-muted-foreground">
                Empfohlen: 1200x630 Pixel für optimale Darstellung
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="og_type">OG Type</Label>
              <Select
                value={formData.og_type}
                onValueChange={(value) => handleChange('og_type', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="website">website</SelectItem>
                  <SelectItem value="article">article</SelectItem>
                  <SelectItem value="product">product</SelectItem>
                  <SelectItem value="profile">profile</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          {/* Twitter Tab */}
          <TabsContent value="twitter" className="space-y-4 mt-4">
            <p className="text-sm text-muted-foreground">
              Twitter Card Tags für optimale Darstellung auf X (Twitter).
            </p>

            <div className="space-y-2">
              <Label htmlFor="twitter_card">Card Type</Label>
              <Select
                value={formData.twitter_card}
                onValueChange={(value) => handleChange('twitter_card', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">Summary</SelectItem>
                  <SelectItem value="summary_large_image">Summary Large Image</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="twitter_title">Twitter Title</Label>
              <Input
                id="twitter_title"
                value={formData.twitter_title || ''}
                onChange={(e) => handleChange('twitter_title', e.target.value)}
                placeholder="Leer = OG/Meta Title verwenden"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="twitter_description">Twitter Description</Label>
              <Textarea
                id="twitter_description"
                value={formData.twitter_description || ''}
                onChange={(e) => handleChange('twitter_description', e.target.value)}
                placeholder="Leer = OG/Meta Description verwenden"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="twitter_image">Twitter Image URL</Label>
              <Input
                id="twitter_image"
                value={formData.twitter_image || ''}
                onChange={(e) => handleChange('twitter_image', e.target.value)}
                placeholder="Leer = OG Image verwenden"
              />
            </div>
          </TabsContent>

          {/* Sitemap Tab */}
          <TabsContent value="sitemap" className="space-y-4 mt-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>In Sitemap aufnehmen</Label>
                <p className="text-xs text-muted-foreground">
                  Seite in sitemap.xml einschließen
                </p>
              </div>
              <Switch
                checked={formData.sitemap_include}
                onCheckedChange={(checked) => handleChange('sitemap_include', checked)}
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Priorität</Label>
                  <Badge variant="outline">{(formData.sitemap_priority || 0.5).toFixed(1)}</Badge>
                </div>
                <Slider
                  value={[formData.sitemap_priority || 0.5]}
                  onValueChange={([value]) => handleChange('sitemap_priority', value)}
                  min={0}
                  max={1}
                  step={0.1}
                  disabled={!formData.sitemap_include}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0.0 (niedrig)</span>
                  <span>1.0 (hoch)</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Änderungshäufigkeit</Label>
                <Select
                  value={formData.sitemap_changefreq}
                  onValueChange={(value) => handleChange('sitemap_changefreq', value)}
                  disabled={!formData.sitemap_include}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="always">always</SelectItem>
                    <SelectItem value="hourly">hourly</SelectItem>
                    <SelectItem value="daily">daily</SelectItem>
                    <SelectItem value="weekly">weekly</SelectItem>
                    <SelectItem value="monthly">monthly</SelectItem>
                    <SelectItem value="yearly">yearly</SelectItem>
                    <SelectItem value="never">never</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          {/* Preview Tab */}
          <TabsContent value="preview" className="space-y-4 mt-4">
            <SerpPreview
              title={formData.meta_title || 'Seitentitel'}
              description={formData.meta_description || 'Beschreibung der Seite...'}
              url={`https://kihub.app${formData.path || '/'}`}
              ogTitle={formData.og_title || formData.meta_title || 'Seitentitel'}
              ogDescription={formData.og_description || formData.meta_description || 'Beschreibung'}
              ogImage={formData.og_image || ''}
            />
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Speichern...' : 'Speichern'}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
