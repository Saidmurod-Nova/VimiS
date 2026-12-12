import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  getBranch as getBranchSupabase,
  listProducts as listProductsSupabase,
  listBranchInventory as listBranchInventorySupabase,
} from '@/lib/supabase/supabaseCatalog';

export function useBranchInventoryModel() {
  const revision = useTableRevision('branches', 'products', 'branch_inventory');
  const { id, businessId: routeBusinessId, branchId } = useParams<Record<string, string>>();
  const businessId = routeBusinessId || id;
  const router = useRouter();
  const [
    { branch, products, inventory, filter, editProduct },
    {
      branch: setBranch,
      products: setProducts,
      inventory: setInventory,
      filter: setFilter,
      editProduct: setEditProduct,
    },
  ] = useScreenFields('BranchInventory', {
    branch: null,
    products: [],
    inventory: [],
    filter: 'all',
    editProduct: null,
  });
  const [{ loading, error, search }, updateView] = useDraft(
    {
      loading: true,
      error: '',
      search: '',
    },
    'BranchInventory',
  );

  useEffect(() => {
    updateView({ loading: true });
    updateView({ error: '' });
    Promise.all([
      getBranchSupabase(branchId),
      listProductsSupabase({ businessId, includeInactive: true, limit: 200 }),
      listBranchInventorySupabase(branchId),
    ])
      .then(([b, p, inv]) => {
        setBranch(b?.business_id === businessId ? b : null);
        setProducts(p || []);
        setInventory(inv || []);
      })
      .catch((loadError) => {
        console.error('Filial inventarini yuklab bo‘lmadi.', loadError);
        updateView({ error: loadError?.message || 'Filial inventarini yuklab bo‘lmadi.' });
        setBranch(null);
        setProducts([]);
        setInventory([]);
      })
      .finally(() => updateView({ loading: false }));
  }, [branchId, businessId, revision]);

  const invByProduct = useMemo(() => {
    const m = {};
    for (const inv of inventory) m[inv.product_id] = inv;
    return m;
  }, [inventory]);

  const rows = useMemo(() => {
    let list = products.map((p) => ({ product: p, inv: invByProduct[p.id] || null }));
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((r) => r.product.name.toLowerCase().includes(q));
    }
    if (filter !== 'all') {
      list = list.filter((r) => {
        const stock = r.inv?.stock || 0;
        if (filter === 'available') return r.inv && r.inv.is_available !== false && stock > 0;
        if (filter === 'out') return r.inv && stock === 0;
        if (filter === 'low') return r.inv && stock > 0 && stock <= 5;
        if (filter === 'disabled') return r.inv && r.inv.is_available === false;
        return true;
      });
    }
    return list;
  }, [products, invByProduct, search, filter]);

  if (loading) return { variant: 0 as const, branchId, businessId };
  if (error) return { variant: 1 as const, branchId, businessId, error };
  if (!branch) return { variant: 2 as const, businessId };

  return {
    variant: 3 as const,
    id,
    branchId,
    businessId,
    branch,
    inventory,
    filter,
    editProduct,
    setFilter,
    search,
    invByProduct,
    rows,
    onChangeSearch: (e) => updateView({ search: e.target.value }),
    onClickSetEditProduct: (product) => () => setEditProduct(product),
    onOpenChangeEditProduct: (o) => !o && setEditProduct(null),
    onSavedEditProduct: (inv) => {
      setInventory((prev) => {
        const exists = prev.some((x) => x.id === inv.id);
        return exists ? prev.map((x) => (x.id === inv.id ? inv : x)) : [...prev, inv];
      });
      setEditProduct(null);
    },
  };
}
