import BranchProducts from '@/screens/buyer/BranchProducts';
import { createPageMetadata } from '@/lib/seo/seo';

export async function generateMetadata({ params }) {
  const { branchId } = await params;
  return createPageMetadata({
    title: 'Filial mahsulotlari',
    description: 'Filial mahsulotlari VireonSpes marketplace orqali ko‘rsatiladi.',
    path: `/branch/${encodeURIComponent(branchId)}/products`,
    noIndex: true,
  });
}

export default function Page() {
  return <BranchProducts />;
}
