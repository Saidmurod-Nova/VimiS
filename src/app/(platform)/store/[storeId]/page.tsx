import { notFound } from 'next/navigation';
import Store from '@/screens/buyer/Store';
import StructuredData from '@/components/seo/StructuredData';
import {
  canonicalUrl,
  cleanSeoText,
  createBreadcrumbSchema,
  createPageMetadata,
  createWebPageSchema,
  isIndexableDescription,
} from '@/lib/seo/seo';
import { getPublicStoreSeoData } from '@/lib/seo/seo-data';

async function getStore(params) {
  const { storeId } = await params;
  return { storeId, store: await getPublicStoreSeoData(storeId) };
}

export async function generateMetadata({ params }) {
  const { storeId, store } = await getStore(params);
  const title = store?.name || 'Do‘kon';
  const description =
    cleanSeoText(store?.description) ||
    `${title} — VireonSpes platformasidagi do‘kon sahifasi.`;

  return createPageMetadata({
    title,
    description,
    path: `/store/${encodeURIComponent(storeId)}`,
    noIndex: !store || !isIndexableDescription(store.description),
    image: store?.logo_url || undefined,
  });
}

export default async function StorePage({ params }) {
  const { storeId, store } = await getStore(params);
  if (!store) notFound();

  const path = `/store/${encodeURIComponent(store.store_id)}`;
  const description = cleanSeoText(store.description) ||
    `${store.name} — VireonSpes platformasidagi do‘kon sahifasi.`;
  const url = canonicalUrl(path);

  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            createWebPageSchema({ path, name: store.name, description }),
            {
              '@type': 'Store',
              '@id': `${url}#store`,
              name: store.name,
              url,
              ...(store.description ? { description: cleanSeoText(store.description, 1000) } : {}),
              ...(store.logo_url ? { image: store.logo_url } : {}),
              ...(store.category_name ? { knowsAbout: store.category_name } : {}),
            },
            createBreadcrumbSchema([
              { name: 'Bosh sahifa', path: '/' },
              { name: store.name, path },
            ]),
          ],
        }}
      />
      <Store key={storeId} initialBusiness={store} />
    </>
  );
}
