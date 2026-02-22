import { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

interface SeoPageRow {
  path: string
  sitemap_priority: number | null
  sitemap_changefreq: string | null
  sitemap_lastmod: string | null
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://kihub.app'

  try {
    const supabase = await createClient()

    const { data: pages } = await supabase
      .from('seo_pages')
      .select('path, sitemap_priority, sitemap_changefreq, sitemap_lastmod')
      .eq('sitemap_include', true)
      .order('sitemap_priority', { ascending: false }) as { data: SeoPageRow[] | null }

    if (!pages || pages.length === 0) {
      // Fallback to default pages
      return getDefaultSitemap(baseUrl)
    }

    return pages.map((page) => ({
      url: `${baseUrl}${page.path}`,
      lastModified: page.sitemap_lastmod ? new Date(page.sitemap_lastmod) : new Date(),
      changeFrequency: (page.sitemap_changefreq || 'weekly') as 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never',
      priority: page.sitemap_priority || 0.5,
    }))
  } catch (error) {
    console.error('Error generating sitemap:', error)
    return getDefaultSitemap(baseUrl)
  }
}

function getDefaultSitemap(baseUrl: string): MetadataRoute.Sitemap {
  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/datenschutz`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/impressum`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.2,
    },
    {
      url: `${baseUrl}/agb`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/avv`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/barrierefreiheit`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]
}
