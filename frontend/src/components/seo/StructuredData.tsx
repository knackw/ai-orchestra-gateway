/**
 * MARKETING-001: SEO Structured Data Component
 *
 * Enhanced JSON-LD structured data for search engines and AI crawlers:
 * - SoftwareApplication schema
 * - Organization schema
 * - FAQ schema with dynamic content
 * - BreadcrumbList schema
 * - Pricing/Offers schema
 */

import Script from 'next/script';

/**
 * Organization information for schema
 */
export interface OrganizationData {
    name: string;
    url: string;
    logo: string;
    description?: string;
    email?: string;
    phone?: string;
    address?: {
        street?: string;
        city?: string;
        postalCode?: string;
        country?: string;
    };
    sameAs?: string[]; // Social media links
}

/**
 * Software application data
 */
export interface SoftwareApplicationData {
    name: string;
    description: string;
    applicationCategory: string;
    operatingSystem?: string;
    offers?: {
        priceCurrency: string;
        price: string | number;
        priceValidUntil?: string;
        availability?: string;
    }[];
    aggregateRating?: {
        ratingValue: number;
        reviewCount: number;
        bestRating?: number;
        worstRating?: number;
    };
    screenshot?: string;
    featureList?: string[];
}

/**
 * FAQ item
 */
export interface FAQItem {
    question: string;
    answer: string;
}

/**
 * Breadcrumb item
 */
export interface BreadcrumbItem {
    name: string;
    url: string;
}

/**
 * Generate Organization schema
 */
function generateOrganizationSchema(org: OrganizationData): object {
    return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: org.name,
        url: org.url,
        logo: org.logo,
        description: org.description,
        email: org.email,
        telephone: org.phone,
        address: org.address
            ? {
                '@type': 'PostalAddress',
                streetAddress: org.address.street,
                addressLocality: org.address.city,
                postalCode: org.address.postalCode,
                addressCountry: org.address.country,
            }
            : undefined,
        sameAs: org.sameAs,
    };
}

/**
 * Generate SoftwareApplication schema
 */
function generateSoftwareApplicationSchema(app: SoftwareApplicationData): object {
    return {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: app.name,
        description: app.description,
        applicationCategory: app.applicationCategory,
        operatingSystem: app.operatingSystem || 'Web',
        offers: app.offers?.map((offer) => ({
            '@type': 'Offer',
            priceCurrency: offer.priceCurrency,
            price: offer.price,
            priceValidUntil: offer.priceValidUntil,
            availability: offer.availability || 'https://schema.org/InStock',
        })),
        aggregateRating: app.aggregateRating
            ? {
                '@type': 'AggregateRating',
                ratingValue: app.aggregateRating.ratingValue,
                reviewCount: app.aggregateRating.reviewCount,
                bestRating: app.aggregateRating.bestRating || 5,
                worstRating: app.aggregateRating.worstRating || 1,
            }
            : undefined,
        screenshot: app.screenshot,
        featureList: app.featureList?.join(', '),
    };
}

/**
 * Generate FAQ schema
 */
function generateFAQSchema(items: FAQItem[]): object {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
            },
        })),
    };
}

/**
 * Generate BreadcrumbList schema
 */
function generateBreadcrumbSchema(items: BreadcrumbItem[]): object {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: item.url,
        })),
    };
}

/**
 * Generate WebSite schema with search action
 */
function generateWebSiteSchema(
    name: string,
    url: string,
    searchUrl?: string
): object {
    const schema: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name,
        url,
    };

    if (searchUrl) {
        schema.potentialAction = {
            '@type': 'SearchAction',
            target: {
                '@type': 'EntryPoint',
                urlTemplate: `${searchUrl}?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
        };
    }

    return schema;
}

// Default data for AI Orchestra Gateway
const DEFAULT_ORGANIZATION: OrganizationData = {
    name: 'AI Orchestra Gateway',
    url: 'https://ai-orchestra.de',
    logo: 'https://ai-orchestra.de/logo.png',
    description:
        'High-security AI orchestration middleware with privacy controls and multi-tenant management.',
    email: 'info@ai-orchestra.de',
    sameAs: [
        'https://github.com/ai-orchestra-gateway',
        'https://twitter.com/ai_orchestra',
        'https://linkedin.com/company/ai-orchestra',
    ],
    address: {
        city: 'Frankfurt',
        country: 'DE',
    },
};

const DEFAULT_SOFTWARE: SoftwareApplicationData = {
    name: 'AI Orchestra Gateway',
    description:
        'Enterprise-grade AI gateway with PII Shield, multi-tenant billing, and DSGVO compliance. Route AI requests securely through EU infrastructure.',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, API',
    offers: [
        {
            priceCurrency: 'EUR',
            price: '0',
            availability: 'https://schema.org/InStock',
        },
        {
            priceCurrency: 'EUR',
            price: '49',
            availability: 'https://schema.org/InStock',
        },
    ],
    featureList: [
        'PII Shield (Privacy Protection)',
        'Multi-Tenant Management',
        'Pay-per-Use Billing',
        'Provider Failover',
        'Usage Analytics',
        'DSGVO Compliance',
        'EU Data Residency',
    ],
};

const DEFAULT_FAQ: FAQItem[] = [
    {
        question: 'Was ist AI Orchestra Gateway?',
        answer:
            'AI Orchestra Gateway ist ein Enterprise-AI-Gateway, das Datenschutz, Multi-Tenant-Management und Billing für AI-Integrationen bietet. Es fungiert als sicherer Proxy zwischen Ihren Anwendungen und AI-Providern wie Anthropic, OpenAI und Google.',
    },
    {
        question: 'Wie funktioniert der PII Shield?',
        answer:
            'Der PII Shield erkennt automatisch personenbezogene Daten (E-Mail, Telefon, IBAN, Namen) in Prompts und ersetzt sie durch Platzhalter, bevor sie an AI-Provider gesendet werden. So wird sichergestellt, dass sensible Daten niemals das EU-Rechenzentrum verlassen.',
    },
    {
        question: 'Welche AI-Provider werden unterstützt?',
        answer:
            'AI Orchestra Gateway unterstützt Anthropic Claude, Google Gemini via Vertex AI, Scaleway Generative AI (Llama, Mistral, Qwen), und OpenAI. Alle Provider können über eine einheitliche API angesprochen werden.',
    },
    {
        question: 'Ist die API DSGVO-konform?',
        answer:
            'Ja, AI Orchestra Gateway ist vollständig DSGVO-konform. Alle Daten werden in EU-Rechenzentren (Frankfurt) verarbeitet. Wir bieten einen AVV (Auftragsverarbeitungsvertrag) und dokumentieren alle Datenschutzmaßnahmen.',
    },
    {
        question: 'Wie wird abgerechnet?',
        answer:
            'AI Orchestra Gateway verwendet ein Credit-System. Sie kaufen Credits und zahlen nur für tatsächlich genutzte AI-Tokens. Der Starter-Plan ist kostenlos mit 100 Credits. Professional bietet 10.000 Credits für 49€/Monat.',
    },
    {
        question: 'Gibt es eine Testphase?',
        answer:
            'Ja, der Starter-Plan ist dauerhaft kostenlos und enthält 100 Credits pro Monat. So können Sie alle Funktionen testen, bevor Sie auf einen bezahlten Plan upgraden.',
    },
];

interface StructuredDataProps {
    /** Include organization schema */
    organization?: boolean | OrganizationData;
    /** Include software application schema */
    software?: boolean | SoftwareApplicationData;
    /** FAQ items to include */
    faq?: FAQItem[];
    /** Breadcrumb items */
    breadcrumbs?: BreadcrumbItem[];
    /** Include website schema with search */
    website?: boolean | { name: string; url: string; searchUrl?: string };
    /** Custom JSON-LD schemas to include */
    custom?: object[];
}

/**
 * StructuredData Component
 *
 * Renders JSON-LD structured data for SEO optimization.
 * Include in page layouts or specific pages for enhanced search visibility.
 *
 * @example
 * // Basic usage with defaults
 * <StructuredData organization software />
 *
 * @example
 * // With FAQ and breadcrumbs
 * <StructuredData
 *   organization
 *   software
 *   faq={myFaqItems}
 *   breadcrumbs={[
 *     { name: 'Home', url: '/' },
 *     { name: 'Docs', url: '/docs' },
 *   ]}
 * />
 */
export function StructuredData({
    organization = true,
    software = true,
    faq,
    breadcrumbs,
    website = true,
    custom,
}: StructuredDataProps) {
    const schemas: object[] = [];

    // Organization schema
    if (organization) {
        const orgData =
            typeof organization === 'object' ? organization : DEFAULT_ORGANIZATION;
        schemas.push(generateOrganizationSchema(orgData));
    }

    // Software application schema
    if (software) {
        const softwareData =
            typeof software === 'object' ? software : DEFAULT_SOFTWARE;
        schemas.push(generateSoftwareApplicationSchema(softwareData));
    }

    // FAQ schema
    if (faq && faq.length > 0) {
        schemas.push(generateFAQSchema(faq));
    } else if (organization || software) {
        // Include default FAQ on main pages
        schemas.push(generateFAQSchema(DEFAULT_FAQ));
    }

    // Breadcrumb schema
    if (breadcrumbs && breadcrumbs.length > 0) {
        schemas.push(generateBreadcrumbSchema(breadcrumbs));
    }

    // Website schema
    if (website) {
        const websiteData =
            typeof website === 'object'
                ? website
                : {
                    name: 'AI Orchestra Gateway',
                    url: 'https://ai-orchestra.de',
                    searchUrl: 'https://ai-orchestra.de/search',
                };
        schemas.push(
            generateWebSiteSchema(
                websiteData.name,
                websiteData.url,
                websiteData.searchUrl
            )
        );
    }

    // Custom schemas
    if (custom) {
        schemas.push(...custom);
    }

    if (schemas.length === 0) {
        return null;
    }

    return (
        <>
            {schemas.map((schema, index) => (
                <Script
                    key={`structured-data-${index}`}
                    id={`structured-data-${index}`}
                    type="application/ld+json"
                    strategy="afterInteractive"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(schema, null, 0),
                    }}
                />
            ))}
        </>
    );
}

export default StructuredData;
