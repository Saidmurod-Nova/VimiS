import { useDraft, hasChanges } from '@/lib/store/hooks/useDraft';
import { useEffect } from 'react';
import { parsePrice } from '@/lib/business/inventory';
import { upsertInventoryForBranch } from '@/lib/supabase/supabaseCatalog';

export function useInventoryEditSheetModel({ open, onOpenChange, branch, product, inventory, onSaved }) {
  const defaults = {
    stock: '0',
    override: '',
    available: true,
  };
  const [{ stock, override, available }, patchDraft] = useDraft(defaults, inventory?.id);
  const setAvailable = (available: typeof defaults.available) => patchDraft({ available });
  const [{ saving, error }, updateView] = useDraft(
    {
      saving: false,
      error: '',
    },
    'InventoryEditSheet',
  );

  useEffect(() => {
    if (open) {
      patchDraft({ stock: String(inventory?.stock ?? 0) });
      patchDraft({ override: inventory?.price_override != null ? String(inventory.price_override) : '' });
      setAvailable(inventory ? inventory.is_available !== false : true);
      updateView({ error: '' });
    }
  }, [open, inventory]);

  const changed =
    !inventory ||
    hasChanges(
      {
        stock: inventory.stock ?? 0,
        override: inventory.price_override,
        available: inventory.is_available !== false,
      },
      { stock: parsePrice(stock), override: override.trim() ? parsePrice(override) : null, available },
    );
  const submit = async (e) => {
    e.preventDefault();
    if (!changed || saving) return;
    updateView({ error: '' });
    const s = parsePrice(stock);
    if (s === null || s < 0) {
      updateView({ error: "Stock noto'g'ri" });
      return;
    }
    const ov = override.trim() === '' ? null : parsePrice(override);
    if (ov !== null && ov < 0) {
      updateView({ error: "Narx noto'g'ri" });
      return;
    }
    updateView({ saving: true });
    try {
      let savedInventory;
      savedInventory = await upsertInventoryForBranch({
        branchId: branch.id,
        productId: product.id,
        stock: s,
        priceOverride: ov,
        isAvailable: available,
      });
      onSaved?.(savedInventory);
      onOpenChange(false);
    } catch (err) {
      updateView({ error: err.response?.data?.error || err.message || "Stockni yangilab bo'lmadi" });
    } finally {
      updateView({ saving: false });
    }
  };

  if (!branch || !product) return { variant: 0 as const };
  const effective = override.trim() !== '' && parsePrice(override) !== null ? parsePrice(override) : product.price;

  return {
    variant: 1 as const,
    open,
    onOpenChange,
    branch,
    product,
    stock,
    override,
    available,
    setAvailable,
    saving,
    error,
    changed,
    submit,
    effective,
    onChangeStock: (e) => patchDraft({ stock: e.target.value }),
    onChangeOverride: (e) => patchDraft({ override: e.target.value }),
  };
}
