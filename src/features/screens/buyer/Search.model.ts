import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useEffect, useMemo } from 'react';
import { useQueryParams } from '@/hooks/use-query-params';
import { useRouter } from 'next/navigation';
import { marketplaceApi } from '@/lib/api/marketplaceApi';

export function useSearchModel() {
  const router = useRouter();
  const [params, setParams] = useQueryParams();
  const query = params.get('q') || '';
  const categoryId = params.get('categoryId') || '';
  const categoryCatalog = marketplaceApi.useCatalogQuery();
  const selectedCategory = categoryCatalog.data?.categories?.find(
    (category) => String(category.id) === categoryId,
  );
  const [{ filter }, update] = useDraft({ filter: 'all' });
  const [{ term }, { term: setTerm }] = useScreenFields('Search', {
    term: query.trim(),
  });
  useEffect(() => {
    const timer = setTimeout(() => setTerm(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);
  const result = marketplaceApi.useSearchQuery({ term, categoryId }, { skip: !term && !categoryId });
  const data = result.currentData || { businesses: [], products: [] };
  const loading = term !== query.trim() || result.isFetching;
  const error = result.isError ? 'Qidiruvda xatolik' : '';

  const counts = useMemo(
    () => ({
      all: data.businesses.length + data.products.length,
      stores: data.businesses.length,
      products: data.products.length,
    }),
    [data],
  );
  const showStores = filter === 'all' || filter === 'stores';
  const showProducts = filter === 'all' || filter === 'products';
  const hasResults = counts.all > 0;
  const hasQuery = !!query.trim();
  const hasCategory = !!categoryId;

  return {
    query,
    selectedCategory,
    filter,
    data,
    loading,
    error,
    counts,
    showStores,
    showProducts,
    hasResults,
    hasQuery,
    hasCategory,
    onChangeSearchQuery: (e) => {
      setParams(e.target.value ? { q: e.target.value } : {}, { replace: true });
    },
    onClickSetParams: () => {
      setParams({}, { replace: true });
    },
    onClickSetParams2: () => setParams(query.trim() ? { q: query } : {}, { replace: true }),
    onClickFilter: (f) => () => update({ filter: f.id }),
    onRetryResult: () => result.refetch(),
    onViewStore: (b) => () => router.push(`/store/${b.store_id}`),
    onViewProduct: (p) => () => router.push(`/product/${p.product_id}`),
  };
}
