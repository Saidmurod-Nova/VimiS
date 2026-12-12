import Categories from '@/screens/buyer/Categories';
import StructuredData from '@/components/seo/StructuredData';
import {
  createBreadcrumbSchema,
  createPageMetadata,
  createWebPageSchema,
} from '@/lib/seo/seo';

const description =
  'Mahsulotlarni VireonSpes marketplace kategoriyalari bo‘yicha ko‘rib chiqing.';

export const metadata = createPageMetadata({
  title: 'Mahsulot kategoriyalari',
  description,
  path: '/categories',
});

export default function Page() {
  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            createWebPageSchema({ path: '/categories', name: 'Mahsulot kategoriyalari', description }),
            createBreadcrumbSchema([
              { name: 'Bosh sahifa', path: '/' },
              { name: 'Kategoriyalar', path: '/categories' },
            ]),
          ],
        }}
      />
      <Categories />
    </>
  );
}
