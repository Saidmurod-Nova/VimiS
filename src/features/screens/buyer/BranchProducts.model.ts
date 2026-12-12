import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { marketplaceApi } from '@/lib/api/marketplaceApi';

export function useBranchProductsModel() {
  const { branchId } = useParams<{ branchId: string }>();
  const router = useRouter();
  const {
    currentData: data,
    isLoading: loading,
    isError,
    refetch,
  } = marketplaceApi.useBranchCatalogQuery(branchId);
  const [{ category }, { category: setCategory }] = useScreenFields('BranchProducts', {
    category: 'all',
  });

  const categories = useMemo(() => {
    const set = new Set<string>((data?.items || []).map((i) => i.category_name).filter(Boolean));
    return Array.from(set);
  }, [data]);

  const items = useMemo(() => {
    let list = data?.items || [];
    if (category !== 'all') list = list.filter((i) => i.category_name === category);
    return list;
  }, [data, category]);

  if (loading) return { variant: 0 as const, branchId };
  if (isError || !data) return { variant: 1 as const, branchId, refetch };

  const { branch, business } = data;

  return {
    variant: 2 as const,
    branchId,
    category,
    setCategory,
    categories,
    items,
    branch,
    business,
    onClickItemName: (item) => () => router.push(`/branch/${branchId}/products/${item.product_id}`),
  };
}
