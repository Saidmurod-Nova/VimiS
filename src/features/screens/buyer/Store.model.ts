import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getPublicBusinessByStoreId, listBranches } from '@/lib/supabase/supabaseCatalog';
import { marketplaceApi } from '@/lib/api/marketplaceApi';
import { useBuyer } from '@/lib/providers/BuyerContext';
import { openInMaps } from '@/lib/geo/maps';

export function useStoreModel({ initialBusiness = null }) {
  const revision = useTableRevision('branches', 'businesses');
  const { storeId } = useParams();
  const router = useRouter();
  const { markVisited, selectedLocation } = useBuyer();
  const [
    { business, branches, loading, sheetOpen, category, sort },
    {
      business: setBusiness,
      branches: setBranches,
      loading: setLoading,
      sheetOpen: setSheetOpen,
      category: setCategory,
      sort: setSort,
    },
  ] = useScreenFields('Store', {
    business: initialBusiness,
    branches: [],
    loading: !initialBusiness,
    sheetOpen: false,
    category: 'all',
    sort: 'relevance',
  });
  const [{ notFound, inactive, selectedBranchId }, updateView] = useDraft(
    {
      notFound: false,
      inactive: false,
      selectedBranchId: null as string | null,
    },
    'Store',
  );
  const catalogQuery = marketplaceApi.useBranchCatalogQuery(selectedBranchId || '', { skip: !selectedBranchId });
  const catalog = catalogQuery.currentData;
  const catalogLoading = catalogQuery.isFetching;
  const catalogError = catalogQuery.isError && 'Katalog yuklanmadi.';

  // Load business + active branches.
  useEffect(() => {
    let isCurrent = true;
    (async () => {
      setLoading(true);
      updateView({ notFound: false });
      updateView({ inactive: false });
      setBranches([]);
      updateView({ selectedBranchId: null });
      try {
        let b;
        b = await getPublicBusinessByStoreId(storeId);
        if (!b) {
          if (isCurrent) updateView({ notFound: true });
          return;
        }
        if (isCurrent) setBusiness(b);
        if (!b.is_active) {
          if (isCurrent) updateView({ inactive: true });
          return;
        }
        const br = await listBranches(b.id);
        const active = (br || []).filter((x) => x.is_active);
        if (!isCurrent) return;
        setBranches(active);
        let initial = null;
        if (active.length === 1) initial = active[0];
        else if (active.length > 1) {
          initial =
            (selectedLocation?.city ? active.find((x) => x.city === selectedLocation.city) : null) || active[0];
        }
        if (isCurrent) updateView({ selectedBranchId: initial ? initial.id : null });
        if (isCurrent) await markVisited(b.id);
      } catch {
        if (isCurrent) updateView({ notFound: true });
      } finally {
        if (isCurrent) setLoading(false);
      }
    })();
    return () => {
      isCurrent = false;
    };
  }, [storeId, selectedLocation?.city, markVisited, initialBusiness, revision]);

  const categories = useMemo(() => {
    const set = new Set<string>((catalog?.items || []).map((i) => i.category_name).filter(Boolean));
    return Array.from(set);
  }, [catalog]);

  const items = useMemo(() => {
    let list = catalog?.items || [];
    if (category !== 'all') list = list.filter((i) => i.category_name === category);
    if (sort === 'price_asc') list = [...list].sort((a, b) => a.effective_price - b.effective_price);
    if (sort === 'price_desc') list = [...list].sort((a, b) => b.effective_price - a.effective_price);
    return list;
  }, [catalog, category, sort]);

  if (loading && !business) return { variant: 0 as const, business };
  if (notFound || !business) return { variant: 1 as const, business };

  const selectedBranch = branches.find((b) => b.id === selectedBranchId);

  return {
    variant: 2 as const,
    selectedLocation,
    business,
    branches,
    sheetOpen,
    category,
    sort,
    setSheetOpen,
    setCategory,
    setSort,
    inactive,
    selectedBranchId,
    catalogLoading,
    catalogError,
    categories,
    items,
    selectedBranch,
    onClickSetSheetOpen: () => setSheetOpen(true),
    onClickOpenInMaps: () => openInMaps(selectedBranch.latitude, selectedBranch.longitude, selectedBranch.name),
    onSelectSelectedBranchId: (b) => {
      updateView({ selectedBranchId: b.id });
      setSheetOpen(false);
      setCategory('all');
    },
    onClickItemName: (item) => () => router.push(`/branch/${selectedBranchId}/products/${item.product_id}`),
  };
}
