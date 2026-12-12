import RootHome from '@/screens/buyer/RootHome';
import StructuredData from '@/components/seo/StructuredData';
import {
  createPageMetadata,
  createWebPageSchema,
} from '@/lib/seo/seo';

const description =
  'Mahalliy do‘konlar va mahsulotlarni VireonSpes marketplace orqali kashf eting.';

export const metadata = createPageMetadata({
  title: 'Mahalliy do‘konlar va mahsulotlar',
  description,
  path: '/',
});

export default function Page() {
  return (
    <>
      <StructuredData
        data={createWebPageSchema({
          path: '/',
          name: 'VireonSpes — Marketplace & Business Platform',
          description,
        })}
      />
      <RootHome />
    </>
  );
}
