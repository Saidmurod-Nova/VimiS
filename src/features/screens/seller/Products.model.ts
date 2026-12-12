import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { listProducts, listBusinessInventory, listProductCategories } from '@/lib/supabase/supabaseCatalog';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useProductsModel() {
  const revision = useTableRevision('products', 'branch_inventory', 'product_categories');
  const router = useRouter();
  const { selectedBusiness: biz, loading: bizLoading } = useBusiness();
  const [
    { products, inventory, categories, categoryId, sort, status },
    {
      products: setProducts,
      inventory: setInventory,
      categories: setCategories,
      categoryId: setCategoryId,
      sort: setSort,
      status: setStatus,
    },
  ] = useScreenFields('Products', {
    products: [],
    inventory: [],
    categories: [],
    categoryId: 'all',
    sort: 'newest',
    status: 'all',
  });
  const [{ loading, search, error }, updateView] = useDraft(
    {
      loading: true,
      search: '',
      error: '',
    },
    'Products',
  );
  const requestId = useRef(0);
  const businessPath = biz ? `/business/${biz.id}` : '/business';

  const loadProducts = useCallback(async () => {
    const currentRequest = ++requestId.current;
    if (!biz?.id) {
      setProducts([]);
      setInventory([]);
      setCategories([]);
      updateView({ loading: false });
      return;
    }
    updateView({ loading: true });
    updateView({ error: '' });
    setProducts([]);
    try {
      const [p, inv, c] = await Promise.all([
        listProducts({ businessId: biz.id, includeInactive: true, limit: 200 }),
        listBusinessInventory(biz.id),
        listProductCategories(biz.id),
      ]);
      if (currentRequest !== requestId.current) return;
      setProducts(p || []);
      setInventory(inv || []);
      setCategories(c || []);
    } catch (loadError) {
      if (currentRequest !== requestId.current) return;
      console.error('Mahsulotlar ro‘yxatini yuklab bo‘lmadi.', loadError);
      updateView({ error: loadError?.message || 'Mahsulotlar ro‘yxatini yuklab bo‘lmadi.' });
      setProducts([]);
      setInventory([]);
      setCategories([]);
    } finally {
      if (currentRequest === requestId.current) updateView({ loading: false });
    }
  }, [biz?.id]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts, revision]);

  const summaryByProduct = useMemo(() => {
    const m = {};
    for (const inv of inventory) {
      const s = m[inv.product_id] || { totalStock: 0, branchCount: 0 };
      s.totalStock += inv.stock || 0;
      s.branchCount += 1;
      m[inv.product_id] = s;
    }
    return m;
  }, [inventory]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (categoryId !== 'all') list = list.filter((p) => p.category_id === categoryId);
    if (status === 'active') list = list.filter((p) => p.is_active);
    if (status === 'inactive') list = list.filter((p) => !p.is_active);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || (p.category_name || '').toLowerCase().includes(q),
      );
    }
    list.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'price') return a.price - b.price;
      if (sort === 'stock')
        return (summaryByProduct[b.id]?.totalStock || 0) - (summaryByProduct[a.id]?.totalStock || 0);
      if (sort === 'lowstock')
        return (summaryByProduct[a.id]?.totalStock ?? 999) - (summaryByProduct[b.id]?.totalStock ?? 999);
      return 0;
    });
    return list;
  }, [products, categoryId, search, sort, status, summaryByProduct]);

  if (bizLoading || loading) return { variant: 0 as const };
  if (!biz) return { variant: 1 as const, onClickBusiness: () => router.push('/business/new') };

  return {
    variant: 2 as const,
    products,
    categories,
    categoryId,
    sort,
    status,
    setCategoryId,
    setSort,
    setStatus,
    search,
    error,
    loadProducts,
    summaryByProduct,
    filtered,
    onClickPrimaryButton: () => router.push(`${businessPath}/products/new`),
    onChangeSearch: (e) => updateView({ search: e.target.value }),
    onClickSecondaryButton: () => router.push(`${businessPath}/products/categories`),
    onClickP: (p) => () => router.push(`${businessPath}/products/${p.id}`),
  };
}
