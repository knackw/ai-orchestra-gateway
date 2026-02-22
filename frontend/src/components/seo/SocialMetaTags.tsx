/**
 * MARKETING-003: Social Meta Tags Component
 *
 * Comprehensive social meta tags for optimal sharing:
 * - OpenGraph tags with optimized 1200x630 image
 * - Twitter Card Large Image support
 * - LinkedIn preview optimization
 * - Dynamic meta descriptions per page
 */

import { Metadata } from 'next';

/**
 * Social image dimensions
 */
export const SOCIAL_IMAGE_DIMENSIONS = {
    og: { width: 1200, height: 630 },
    twitter: { width: 1200, height: 600 },
    linkedin: { width: 1200, height: 627 },
};

/**
 * Social meta configuration
 */
export interface SocialMetaConfig {
    /** Page title */
    title: string;
    /** Page description (max 160 chars for SEO, 200 for social) */
    description: string;
    /** Canonical URL of the page */
    url: string;
    /** Social share image URL (1200x630 recommended) */
    image?: string;
    /** Image alt text for accessibility */
    imageAlt?: string;
    /** Site name */
    siteName?: string;
    /** Content type */
    type?: 'website' | 'article' | 'product';
    /** Article metadata (for type: article) */
    article?: {
        publishedTime?: string;
        modifiedTime?: string;
        author?: string;
        section?: string;
        tags?: string[];
    };
    /** Twitter handle (without @) */
    twitterSite?: string;
    /** Twitter creator handle (without @) */
    twitterCreator?: string;
    /** Locale for content */
    locale?: string;
    /** Alternate locales */
    alternateLocales?: string[];
    /** Keywords for the page */
    keywords?: string[];
    /** Author name */
    author?: string;
    /** Robots directive */
    robots?: string;
    /** Theme color */
    themeColor?: string;
}

/**
 * Default social meta configuration
 */
const DEFAULT_CONFIG: Partial<SocialMetaConfig> = {
    siteName: 'AI Orchestra Gateway',
    type: 'website',
    twitterSite: 'ai_orchestra',
    locale: 'de_DE',
    alternateLocales: ['en_US'],
    themeColor: '#2563eb',
    author: 'AI Orchestra Team',
    robots: 'index, follow',
    image: 'https://ai-orchestra.de/og-image.png',
    imageAlt: 'AI Orchestra Gateway - Secure AI Orchestration',
};

/**
 * Generate complete metadata for a page
 *
 * Use this in your page's generateMetadata function or export as metadata
 *
 * @param config - Social meta configuration
 * @returns Next.js Metadata object
 *
 * @example
 * // In page.tsx
 * import { generateSocialMeta } from '@/components/seo/SocialMetaTags';
 *
 * export const metadata = generateSocialMeta({
 *   title: 'Pricing - AI Orchestra Gateway',
 *   description: 'Choose the perfect plan for your AI integration needs.',
 *   url: 'https://ai-orchestra.de/pricing',
 * });
 */
export function generateSocialMeta(config: SocialMetaConfig): Metadata {
    const mergedConfig = { ...DEFAULT_CONFIG, ...config };

    const {
        title,
        description,
        url,
        image,
        imageAlt,
        siteName,
        type,
        article,
        twitterSite,
        twitterCreator,
        locale,
        alternateLocales,
        keywords,
        author,
        robots,
        themeColor,
    } = mergedConfig;

    // Build the metadata object
    const metadata: Metadata = {
        // Basic meta
        title,
        description,
        keywords: keywords?.join(', '),
        authors: author ? [{ name: author }] : undefined,
        robots,

        // OpenGraph meta
        openGraph: {
            title,
            description,
            url,
            siteName,
            type: type as 'website' | 'article',
            locale,
            alternateLocale: alternateLocales,
            images: image
                ? [
                    {
                        url: image,
                        width: SOCIAL_IMAGE_DIMENSIONS.og.width,
                        height: SOCIAL_IMAGE_DIMENSIONS.og.height,
                        alt: imageAlt || title,
                        type: 'image/png',
                    },
                ]
                : undefined,
        },

        // Twitter Card meta
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            site: twitterSite ? `@${twitterSite}` : undefined,
            creator: twitterCreator ? `@${twitterCreator}` : undefined,
            images: image
                ? [
                    {
                        url: image,
                        alt: imageAlt || title,
                        width: SOCIAL_IMAGE_DIMENSIONS.twitter.width,
                        height: SOCIAL_IMAGE_DIMENSIONS.twitter.height,
                    },
                ]
                : undefined,
        },

        // Additional meta
        alternates: {
            canonical: url,
            languages: alternateLocales?.reduce(
                (acc, locale) => {
                    acc[locale.split('_')[0]] = `${url}?lang=${locale.split('_')[0]}`;
                    return acc;
                },
                {} as Record<string, string>
            ),
        },

        // Theme and icons
        themeColor,

        // Verification tags can be added here
        verification: {
            // google: 'google-site-verification-id',
            // yandex: 'yandex-verification-id',
        },
    };

    // Add article-specific OpenGraph data
    if (type === 'article' && article) {
        metadata.openGraph = {
            ...metadata.openGraph,
            type: 'article',
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: article.author ? [article.author] : undefined,
            section: article.section,
            tags: article.tags,
        };
    }

    return metadata;
}

/**
 * Pre-defined social meta for common pages
 */
export const PAGE_META = {
    home: generateSocialMeta({
        title: 'AI Orchestra Gateway - Secure AI Orchestration',
        description:
            'Enterprise-grade AI gateway with privacy protection, multi-tenant billing, and DSGVO compliance. Route AI requests securely through EU infrastructure.',
        url: 'https://ai-orchestra.de',
        keywords: [
            'AI Gateway',
            'AI Proxy',
            'GDPR compliant AI',
            'DSGVO AI',
            'PII Protection',
            'Multi-tenant AI',
            'AI Billing',
            'Anthropic',
            'OpenAI',
            'Claude API',
        ],
    }),

    pricing: generateSocialMeta({
        title: 'Pricing - AI Orchestra Gateway',
        description:
            'Flexible pricing plans for AI integration. Start free with 100 credits or upgrade to Professional for 10,000 credits at €49/month. Enterprise plans available.',
        url: 'https://ai-orchestra.de/pricing',
        keywords: ['AI pricing', 'API credits', 'AI billing', 'Claude pricing', 'GPT pricing'],
    }),

    docs: generateSocialMeta({
        title: 'Documentation - AI Orchestra Gateway',
        description:
            'Complete documentation for AI Orchestra Gateway. Learn how to integrate, configure providers, manage tenants, and optimize your AI workflows.',
        url: 'https://ai-orchestra.de/docs',
        keywords: ['AI API documentation', 'AI Gateway docs', 'API integration guide'],
    }),

    developers: generateSocialMeta({
        title: 'Developer Portal - AI Orchestra Gateway',
        description:
            'API reference, SDKs, and code examples for developers. Integrate AI capabilities into your applications with our comprehensive developer resources.',
        url: 'https://ai-orchestra.de/developers',
        keywords: ['AI API', 'API reference', 'SDK', 'AI development', 'API examples'],
    }),

    blog: generateSocialMeta({
        title: 'Blog - AI Orchestra Gateway',
        description:
            'Latest news, tutorials, and insights about AI integration, privacy protection, and enterprise AI solutions from the AI Orchestra team.',
        url: 'https://ai-orchestra.de/blog',
        type: 'website',
        keywords: ['AI blog', 'AI news', 'AI tutorials', 'Privacy AI'],
    }),

    contact: generateSocialMeta({
        title: 'Contact - AI Orchestra Gateway',
        description:
            'Get in touch with our team for support, sales inquiries, or partnership opportunities. We\'re here to help you succeed with AI integration.',
        url: 'https://ai-orchestra.de/contact',
        keywords: ['AI support', 'AI contact', 'AI partnership'],
    }),

    privacy: generateSocialMeta({
        title: 'Datenschutz - AI Orchestra Gateway',
        description:
            'Unsere Datenschutzerklärung gemäß DSGVO. Erfahren Sie, wie wir Ihre Daten schützen und verarbeiten.',
        url: 'https://ai-orchestra.de/datenschutz',
        robots: 'index, follow',
    }),

    terms: generateSocialMeta({
        title: 'AGB - AI Orchestra Gateway',
        description:
            'Allgemeine Geschäftsbedingungen für die Nutzung von AI Orchestra Gateway.',
        url: 'https://ai-orchestra.de/agb',
        robots: 'index, follow',
    }),

    impressum: generateSocialMeta({
        title: 'Impressum - AI Orchestra Gateway',
        description: 'Impressum und rechtliche Informationen zu AI Orchestra Gateway.',
        url: 'https://ai-orchestra.de/impressum',
        robots: 'index, follow',
    }),
};

/**
 * Generate article metadata for blog posts
 *
 * @param config - Article configuration
 * @returns Next.js Metadata object
 */
export function generateArticleMeta(config: {
    title: string;
    description: string;
    url: string;
    image?: string;
    publishedTime: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
    tags?: string[];
}): Metadata {
    return generateSocialMeta({
        title: config.title,
        description: config.description,
        url: config.url,
        image: config.image,
        type: 'article',
        article: {
            publishedTime: config.publishedTime,
            modifiedTime: config.modifiedTime,
            author: config.author,
            section: config.section,
            tags: config.tags,
        },
    });
}

/**
 * Component to render social meta tags in head
 *
 * Note: For Next.js 13+ App Router, prefer using generateSocialMeta
 * in your page's metadata export instead of this component.
 */
export function SocialMetaTags({ config }: { config: SocialMetaConfig }) {
    // This is primarily for documentation purposes
    // In Next.js App Router, use metadata export or generateMetadata instead
    return null;
}

export default SocialMetaTags;
