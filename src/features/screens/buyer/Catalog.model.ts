import { marketplaceApi } from '@/lib/api/marketplaceApi';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useMemo } from 'react';
import { useQueryParams } from '@/hooks/use-query-params';
import { useRouter } from 'next/navigation';

export function useCatalogModel() {
  const router = useRouter();
  const [searchParams, setSearchParams] = useQueryParams();
  const [{ query }, update] = useDraft({ query: '' });
  const categoryId = searchParams.get('categoryId') || '';
  const { data, isLoading: loading, error: failure, refetch: loadCatalog } = marketplaceApi.useFullCatalogQuery();
  const error = failure?.message;
  const { categories = [], products = [], businesses = [] } = data || {};

  const selectCategory = (id) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (id) next.set('categoryId', id);
        else next.delete('categoryId');
        return next;
      },
      { replace: true },
    );
  };

  const businessMap = useMemo(() => new Map(businesses.map((business) => [business.id, business])), [businesses]);
  const selectedCategory = categories.find((category) => category.id === categoryId);
  const filteredProducts = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const childIds =
      selectedCategory && !selectedCategory.parent_id
        ? categories
            .filter((category) => category.parent_id === selectedCategory.id)
            .map((category) => category.id)
        : [];
    const matchingCategoryIds = selectedCategory
      ? selectedCategory.parent_id
        ? [selectedCategory.id, selectedCategory.parent_id]
        : [selectedCategory.id, ...childIds]
      : [];
    return products.filter((product) => {
      const business = businessMap.get(product.business_id);
      if (!business) return false;
      if (categoryId && !matchingCategoryIds.includes(business.category_id)) return false;
      return (
        !term ||
        `${product.name} ${product.category_name || ''} ${business.name}`.toLocaleLowerCase().includes(term)
      );
    });
  }, [products, businesses, businessMap, categories, categoryId, query, selectedCategory]);

  return {
    query,
    categoryId,
    loading,
    loadCatalog,
    error,
    categories,
    selectCategory,
    businessMap,
    filteredProducts,
    onClickSelectCategory: () => selectCategory(''),
    onChangeQuery: (event) => update({ query: event.target.value }),
    onClickProductName: (product) => () => router.push(`/product/${product.id}`),
  };
}
