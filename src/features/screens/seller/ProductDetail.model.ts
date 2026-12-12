import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect, useMemo, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/supabase';
import { useBusiness } from '@/lib/providers/BusinessContext';
import { useToast } from '@/components/ui/use-toast';

export function useProductDetailModel() {
  const revision = useTableRevision('products', 'branches', 'branch_inventory');
  const { id, businessId } = useParams();
  const router = useRouter();
  const { selectedBusiness } = useBusiness();
  const { toast } = useToast();
  const [
    { product, branches, inventory, editBranch, assignOpen },
    {
      product: setProduct,
      branches: setBranches,
      inventory: setInventory,
      editBranch: setEditBranch,
      assignOpen: setAssignOpen,
    },
  ] = useScreenFields('ProductDetail', {
    product: null,
    branches: [],
    inventory: [],
    editBranch: null,
    assignOpen: false,
  });
  const [{ loading, toggling }, updateView] = useDraft(
    {
      loading: true,
      toggling: false,
    },
    'ProductDetail',
  );
  // branch being edited
  const requestId = useRef(0);

  const load = async () => {
    const currentRequest = ++requestId.current;
    const targetBusinessId = businessId || selectedBusiness?.id;
    updateView({ loading: true });
    setProduct(null);
    setBranches([]);
    setInventory([]);
    try {
      const { data: p, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .eq('business_id', targetBusinessId)
        .maybeSingle();
      if (productError) throw productError;
      if (currentRequest !== requestId.current) return;
      setProduct(p);
      if (p) {
        const [branchesResult, inventoryResult] = await Promise.all([
          supabase.from('branches').select('*').eq('business_id', targetBusinessId).order('name'),
          supabase.from('branch_inventory').select('*').eq('product_id', p.id).eq('business_id', targetBusinessId),
        ]);
        if (branchesResult.error) throw branchesResult.error;
        if (inventoryResult.error) throw inventoryResult.error;
        if (currentRequest !== requestId.current) return;
        setBranches(branchesResult.data || []);
        setInventory(inventoryResult.data || []);
      }
    } catch (error) {
      if (currentRequest !== requestId.current) return;
      console.error('Mahsulot ma’lumotlarini yuklab bo‘lmadi.', error);
      toast({ title: error?.message || 'Mahsulot ma’lumotlarini yuklab bo‘lmadi.', variant: 'destructive' });
      setProduct(null);
      setBranches([]);
      setInventory([]);
    } finally {
      if (currentRequest === requestId.current) updateView({ loading: false });
    }
  };

  useEffect(() => {
    load();
  }, [id, businessId, selectedBusiness?.id, revision]);

  const invByBranch = useMemo(() => {
    const m = {};
    for (const inv of inventory) m[inv.branch_id] = inv;
    return m;
  }, [inventory]);

  const toggleActive = async () => {
    updateView({ toggling: true });
    try {
      const { data, error } = await supabase
        .from('products')
        .update({ is_active: !product.is_active })
        .eq('id', id)
        .eq('business_id', businessId || selectedBusiness?.id)
        .select()
        .single();
      if (error) throw error;
      setProduct(data);
      toast({ title: product.is_active ? 'Mahsulot arxivlandi' : 'Mahsulot faollashtirildi' });
    } catch (err) {
      toast({ title: err.message || 'Amalga oshmadi', variant: 'destructive' });
    } finally {
      updateView({ toggling: false });
    }
  };

  const productsPath = `/business/${businessId || selectedBusiness?.id}/products`;
  if (loading) return { variant: 0 as const, productsPath };
  if (!product) return { variant: 1 as const, productsPath };

  const assignedCount = inventory.length;

  return {
    variant: 2 as const,
    id,
    product,
    branches,
    inventory,
    editBranch,
    assignOpen,
    setAssignOpen,
    toggling,
    load,
    invByBranch,
    toggleActive,
    productsPath,
    assignedCount,
    onClickGhostButton: () => router.push(`${productsPath}/${id}/edit`),
    onClickSetAssignOpen: () => setAssignOpen(true),
    onClickSetEditBranch: (b) => () => setEditBranch(b),
    onOpenChangeEditBranch: (o) => !o && setEditBranch(null),
    onSavedEditBranch: (inv) => {
      setInventory((prev) => {
        const exists = prev.some((x) => x.id === inv.id);
        return exists ? prev.map((x) => (x.id === inv.id ? inv : x)) : [...prev, inv];
      });
      setEditBranch(null);
    },
  };
}
