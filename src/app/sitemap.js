import {
  SITE_URL,
} from '@/lib/seo/seo';
import { getIndexablePublicListings } from '@/lib/seo/seo-data';

export const dynamic = 'force-dynamic';

function lastModified(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : undefined;
}

export default async function sitemap() {
  const { stores, products } = await getIndexablePublicListings();
  const staticPages = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/catalog`,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/categories`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/ai-info`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  return [
    ...staticPages,
    ...stores.map((store) => ({
      url: `${SITE_URL}/store/${encodeURIComponent(store.store_id)}`,
      lastModified: lastModified(store.updated_at),
      changeFrequency: 'weekly',
      priority: 0.7,
    })),
    ...products.map((product) => ({
      url: `${SITE_URL}/product/${encodeURIComponent(product.id)}`,
      lastModified: lastModified(product.updated_at),
      changeFrequency: 'weekly',
      priority: 0.6,
    })),
  ];
}
