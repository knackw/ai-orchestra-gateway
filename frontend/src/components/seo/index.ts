/**
 * SEO Components Index
 *
 * Export all SEO-related components for easy importing
 */

export { StructuredData } from './StructuredData';
export type {
  OrganizationData,
  SoftwareApplicationData,
  FAQItem,
  BreadcrumbItem,
} from './StructuredData';

export {
  SocialMetaTags,
  generateSocialMeta,
  generateArticleMeta,
  PAGE_META,
  SOCIAL_IMAGE_DIMENSIONS,
} from './SocialMetaTags';
export type { SocialMetaConfig } from './SocialMetaTags';
