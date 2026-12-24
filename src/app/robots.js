import { BUSINESS_CONFIG } from '../config/business';

export default function robots() {
  const baseUrl = BUSINESS_CONFIG.siteUrl.replace(/\/$/, '');
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
