import { Suspense } from 'react';
import { connection } from 'next/server';
import Catalog from '@/screens/buyer/Catalog';
import StructuredData from '@/components/seo/StructuredData';
import {
  createBreadcrumbSchema,
  createPageMetadata,
  createWebPageSchema,
} from '@/lib/seo/seo';

const description =
  'Mahsulotlarni VireonSpes marketplace katalogida ko‘ring va do‘konlar bo‘yicha toping.';

export const metadata = createPageMetadata({
  title: 'Mahsulotlar katalogi',
  description,
  path: '/catalog',
});

export default async function Page() {
  await connection();
  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            createWebPageSchema({ path: '/catalog', name: 'Mahsulotlar katalogi', description }),
            createBreadcrumbSchema([
              { name: 'Bosh sahifa', path: '/' },
              { name: 'Katalog', path: '/catalog' },
            ]),
          ],
        }}
      />
      <Suspense
        fallback={
          <section className="workspace-page space-y-2">
            <h1 className="font-display text-2xl font-semibold tracking-tight">Mahsulotlar katalogi</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </section>
        }
      >
        <Catalog />
      </Suspense>
    </>
  );
}
