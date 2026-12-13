import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRouter, useParams } from 'next/navigation';
import { marketplaceApi } from '@/lib/api/marketplaceApi';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/providers/AuthContext';
import { useCart } from '@/lib/providers/CartContext';

export function useProductDetailModel({ initialProduct = null, initialBusiness = null } = {}) {
  const { branchId, productId } = useParams<Record<string, string>>();
  const router = useRouter();
  const { toast } = useToast();
  const details = marketplaceApi.useProductDetailsQuery(productId);
  const product = details.currentData?.product || initialProduct;
  const business = details.currentData?.business || initialBusiness || initialProduct?.business;
  const branches = details.currentData?.branches || [];
  const selectedBranchId =
    branches.find((branch) => branch.id === branchId)?.id || (branches.length === 1 ? branches[0].id : null);
  const catalogQuery = marketplaceApi.useBranchCatalogQuery(selectedBranchId || '', { skip: !selectedBranchId });
  const catalog = catalogQuery.currentData;
  const catalogLoading = catalogQuery.isFetching;
  const catalogError = catalogQuery.isError && 'Filial katalogini yuklab bo‘lmadi.';
  const loading = details.isFetching && !product;
  const error = details.error && ('message' in details.error ? details.error.message : 'Mahsulot yuklanmadi.');
  const { addItem } = useCart();
  const { user, authChecked, navigateToLogin } = useAuth();
  const [{ adding, checkout }, updateView] = useDraft(
    {
      adding: false,
      checkout: false,
    },
    'ProductDetail:' + productId + ':' + selectedBranchId,
  );
  const [{ conflictOpen }, { conflictOpen: setConflictOpen }] = useScreenFields('ProductDetail', {
    conflictOpen: false,
  });

  if (loading) return { variant: 0 as const, branchId };
  if (error) return { variant: 1 as const, branchId, details, error };

  if (!product) return { variant: 2 as const, details };

  const item = (catalog?.items || []).find((i) => i.product_id === productId);
  const selectedBranch = branches.find((b) => b.id === selectedBranchId);

  const onBranchChange = (v) => {
    // Canonicalize to the branch-scoped route so the link is shareable and
    // back-navigation works from the catalog list.
    router.replace(`/branch/${v}/products/${productId}`);
  };

  const canAdd = Boolean(authChecked && item?.available && selectedBranchId && !catalogError);

  const doAdd = async (forceNew: boolean, order: boolean) => {
    if (!canAdd || adding) return;
    if (!user) return navigateToLogin();
    updateView({ adding: true, checkout: order });
    try {
      const res = await addItem(productId, selectedBranchId, 1, { forceNew });
      if (res && res.conflict) {
        setConflictOpen(true);
        return;
      }
      if (order) {
        router.push('/checkout');
        return;
      }
      toast({ title: "Savatga qo'shildi", description: item.name });
    } catch (e) {
      toast({ title: e?.response?.data?.error || e?.message || "Qo'shib bo'lmadi", variant: 'destructive' });
    } finally {
      updateView({ adding: false });
    }
  };
  const onAdd = () => doAdd(false, false);
  const onOrder = () => doAdd(false, true);
  const onConfirmConflict = () => {
    setConflictOpen(false);
    return doAdd(true, checkout);
  };

  let availabilityText = 'Filialni tanlang';
  if (!authChecked) availabilityText = 'Hisob tekshirilmoqda…';
  else if (selectedBranchId) {
    if (catalogLoading && !catalog) availabilityText = 'Mavjudlik tekshirilmoqda…';
    else if (catalogError) availabilityText = 'Mavjudlikni tekshirib bo‘lmadi';
    else availabilityText = 'Mavjud emas';
  }

  return {
    variant: 3 as const,
    branchId,
    details,
    product,
    business,
    branches,
    selectedBranchId,
    catalogQuery,
    catalogError,
    adding,
    conflictOpen,
    setConflictOpen,
    item,
    selectedBranch,
    onBranchChange,
    canAdd,
    onAdd,
    onOrder,
    checkout,
    onConfirmConflict,
    checking: !authChecked || Boolean(selectedBranchId && catalogLoading && !catalog),
    availabilityText,
    onClickStore: () => router.push(`/store/${business.store_id}`),
  };
}
