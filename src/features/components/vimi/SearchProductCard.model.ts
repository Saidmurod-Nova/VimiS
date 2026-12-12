import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useAuth } from '@/lib/providers/AuthContext';
import { useCart } from '@/lib/providers/CartContext';
import { getAuthErrorMessage } from '@/lib/supabase/supabase';
import { getPublicProductDetails } from '@/lib/supabase/supabaseCatalog';
import { useToast } from '@/components/ui/use-toast';

export function useSearchProductCardModel({ product, onView, className = undefined }) {
  const { user, navigateToLogin } = useAuth();
  const { addItem } = useCart();
  const { toast } = useToast();
  const [
    { branches, selectedBranchId, branchDialogOpen, conflictOpen },
    {
      branches: setBranches,
      selectedBranchId: setSelectedBranchId,
      branchDialogOpen: setBranchDialogOpen,
      conflictOpen: setConflictOpen,
    },
  ] = useScreenFields('SearchProductCard', {
    branches: [],
    selectedBranchId: '',
    branchDialogOpen: false,
    conflictOpen: false,
  });
  const [{ loadingBranches, adding, conflictBranchId }, updateView] = useDraft(
    {
      loadingBranches: false,
      adding: false,
      conflictBranchId: '',
    },
    'SearchProductCard',
  );

  const addToBranch = async (branchId, forceNew = false) => {
    updateView({ adding: true });
    try {
      const result = await addItem(product.product_id, branchId, 1, { forceNew });
      if (result?.conflict) {
        updateView({ conflictBranchId: branchId });
        setConflictOpen(true);
        return;
      }
      setBranchDialogOpen(false);
      toast({ title: "Savatga qo'shildi", description: product.name });
    } catch (error) {
      toast({
        title: getAuthErrorMessage(error, 'Mahsulot savatga qo‘shilmadi.'),
        variant: 'destructive',
      });
    } finally {
      updateView({ adding: false });
    }
  };

  const handleAdd = async () => {
    if (!user) {
      navigateToLogin();
      return;
    }

    updateView({ loadingBranches: true });
    try {
      const { branches: activeBranches } = await getPublicProductDetails(product.product_id);
      if (activeBranches.length === 0) {
        toast({ title: 'Faol filial topilmadi', variant: 'destructive' });
      } else if (activeBranches.length === 1) {
        await addToBranch(activeBranches[0].id);
      } else {
        setBranches(activeBranches);
        setSelectedBranchId('');
        setBranchDialogOpen(true);
      }
    } catch (error) {
      toast({
        title: getAuthErrorMessage(error, 'Filiallar yuklanmadi.'),
        variant: 'destructive',
      });
    } finally {
      updateView({ loadingBranches: false });
    }
  };

  const confirmCartChange = () => {
    setConflictOpen(false);
    if (conflictBranchId) void addToBranch(conflictBranchId, true);
  };

  return {
    product,
    onView,
    className,
    branches,
    selectedBranchId,
    branchDialogOpen,
    conflictOpen,
    setSelectedBranchId,
    setBranchDialogOpen,
    setConflictOpen,
    loadingBranches,
    adding,
    confirmCartChange,
    onClickHandleAdd: () => void handleAdd(),
    onClickSetBranchDialogOpen: () => setBranchDialogOpen(false),
    onClickAddToBranch: () => void addToBranch(selectedBranchId),
  };
}
