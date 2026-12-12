import { useRouter } from 'next/navigation';

export function useProductPerformanceModel({ products, businessId }) {
  const router = useRouter();
  if (!products || products.length === 0) {
    return { variant: 0 as const };
  }
  return {
    variant: 1 as const,
    products,
    onClickBusiness: (p) => () => p.productId && router.push(`/business/${businessId}/products/${p.productId}`),
  };
}
