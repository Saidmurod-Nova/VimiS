import ProductDetail from '@/screens/buyer/ProductDetail';
import { createPageMetadata } from '@/lib/seo/seo';

export async function generateMetadata({ params }) {
  const { productId } = await params;
  return createPageMetadata({
    title: 'Mahsulot',
    description: 'Mahsulot sahifasini VireonSpes marketplace katalogida ko‘ring.',
    path: `/product/${encodeURIComponent(productId)}`,
    noIndex: true,
  });
}

export default function BranchProductPage() {
  return <ProductDetail />;
}
