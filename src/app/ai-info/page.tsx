import AiInfo from '@/screens/AiInfo';
import StructuredData from '@/components/seo/StructuredData';
import {
  createBreadcrumbSchema,
  createPageMetadata,
  createWebPageSchema,
} from '@/lib/seo';

const description =
  'VireonSpes — mahsulot va do‘konlarni topish, biznes hamda buyurtmalarni boshqarish uchun marketplace va biznes platformasi.';

export const metadata = createPageMetadata({
  title: 'VireonSpes haqida',
  description,
  path: '/ai-info',
});

export default function Page() {
  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            createWebPageSchema({ path: '/ai-info', name: 'VireonSpes haqida', description }),
            createBreadcrumbSchema([
              { name: 'Bosh sahifa', path: '/' },
              { name: 'VireonSpes haqida', path: '/ai-info' },
            ]),
          ],
        }}
      />
      <AiInfo />
    </>
  );
}
