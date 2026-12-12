import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { upsertInventoryForBranch } from '@/lib/supabase/supabaseCatalog';

export function useBranchAssignSheetModel({
  open,
  onOpenChange,
  product,
  branches,
  inventoryByBranch = {},
  onAssigned,
}) {
  const [{ selected }, { selected: setSelected }] = useScreenFields('BranchAssignSheet', {
    selected: [],
  });
  const [{ saving, error }, updateView] = useDraft(
    {
      saving: false,
      error: '',
    },
    'BranchAssignSheet',
  );

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = async (e) => {
    e.preventDefault();
    if (selected.length === 0) {
      updateView({ error: 'Kamida bitta filial tanlang' });
      return;
    }
    updateView({ error: '' });
    updateView({ saving: true });
    try {
      for (const branchId of selected) {
        await upsertInventoryForBranch({ branchId, productId: product.id, stock: 0, isAvailable: true });
      }
      onAssigned?.();
      onOpenChange(false);
      setSelected([]);
    } catch (err) {
      updateView({ error: err.response?.data?.error || "Filiallarga qo'shilmadi" });
    } finally {
      updateView({ saving: false });
    }
  };

  if (!product) return { variant: 0 as const };
  const available = (branches || []).filter((b) => b.is_active && !inventoryByBranch[b.id]);

  return {
    variant: 1 as const,
    open,
    onOpenChange,
    product,
    selected,
    saving,
    error,
    submit,
    available,
    onCheckedChangeBId: (b) => () => toggle(b.id),
  };
}
