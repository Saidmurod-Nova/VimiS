import BuyerBranch from '@/screens/buyer/BuyerBranch';
import { createPageMetadata } from '@/lib/seo/seo';

export async function generateMetadata({ params }) {
  const { branchId } = await params;
  return createPageMetadata({
    title: 'Filial',
    description: 'Filial ma’lumotlari VireonSpes marketplace orqali ko‘rsatiladi.',
    path: `/branch/${encodeURIComponent(branchId)}`,
    noIndex: true,
  });
}

export default function Page() {
  return <BuyerBranch />;
}
