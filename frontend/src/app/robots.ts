import { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

interface AiCrawler {
  user_agent: string
  is_allowed: boolean
  crawl_delay: number
  allow_paths: string[] | null
  disallow_paths: string[] | null
}

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://kihub.app'

  try {
    const supabase = await createClient()

    // Get AI crawler settings
    const { data: crawlers } = await supabase
      .from('seo_ai_crawlers')
      .select('user_agent, is_allowed, crawl_delay, allow_paths, disallow_paths')
      .order('crawler_name') as { data: AiCrawler[] | null }

    const rules: MetadataRoute.Robots['rules'] = []

    // Default rule for all crawlers
    rules.push({
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin/', '/dashboard/'],
    })

    // AI Crawler specific rules
    if (crawlers && crawlers.length > 0) {
      for (const crawler of crawlers) {
        if (crawler.is_allowed) {
          const allowPaths = crawler.allow_paths && crawler.allow_paths.length > 0 ? crawler.allow_paths : '/'
          const rule: { userAgent: string; allow: string | string[]; disallow?: string[]; crawlDelay?: number } = {
            userAgent: crawler.user_agent,
            allow: allowPaths,
          }

          if (crawler.disallow_paths && crawler.disallow_paths.length > 0) {
            rule.disallow = crawler.disallow_paths
          }

          if (crawler.crawl_delay > 0) {
            rule.crawlDelay = crawler.crawl_delay
          }

          rules.push(rule)
        } else {
          rules.push({
            userAgent: crawler.user_agent,
            disallow: ['/'],
          })
        }
      }
    }

    return {
      rules,
      sitemap: `${baseUrl}/sitemap.xml`,
    }
  } catch (error) {
    console.error('Error generating robots.txt:', error)
    // Fallback
    return {
      rules: [
        {
          userAgent: '*',
          allow: '/',
          disallow: ['/api/', '/admin/', '/dashboard/'],
        },
        {
          userAgent: 'GPTBot',
          allow: '/',
        },
        {
          userAgent: 'ClaudeBot',
          allow: '/',
        },
        {
          userAgent: 'Google-Extended',
          allow: '/',
        },
      ],
      sitemap: `${baseUrl}/sitemap.xml`,
    }
  }
}
