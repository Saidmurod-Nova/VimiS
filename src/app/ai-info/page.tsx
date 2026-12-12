import AiInfo from '@/screens/AiInfo';
import StructuredData from '@/components/seo/StructuredData';
import {
  createBreadcrumbSchema,
  createPageMetadata,
  createWebPageSchema,
} from '@/lib/seo/seo';

const description =
  'VireonSpes (VimiS) — o‘zbek tilidagi marketplace: do‘kon va mahsulot qidirish, savat, manzil, buyurtma hamda biznes va kuryer boshqaruvi.';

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
