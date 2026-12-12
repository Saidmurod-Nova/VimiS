import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useEffect, useId } from 'react';
import { listPublicCategories } from '@/lib/supabase/supabaseCatalog';

export function useCategorySelectModel({ value, onChange, label = 'Kategoriya' }) {
  const id = useId();
  const [{ items, reloadKey }, { items: setItems, reloadKey: setReloadKey }] = useScreenFields('CategorySelect', {
    items: [],
    reloadKey: 0,
  });
  const [{ loading, error }, updateView] = useDraft(
    {
      loading: true,
      error: '',
    },
    'CategorySelect',
  );

  useEffect(() => {
    let active = true;
    const load = async () => {
      updateView({ loading: true });
      updateView({ error: '' });
      try {
        const categories = await listPublicCategories();
        if (active) setItems((categories || []).filter((category) => !category.parent_id));
      } catch (loadError) {
        console.error('Kategoriyalarni yuklab bo‘lmadi.', loadError);
        if (active) updateView({ error: loadError?.message || 'Kategoriyalarni yuklab bo‘lmadi.' });
      } finally {
        if (active) updateView({ loading: false });
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return {
    value,
    label,
    id,
    items,
    loading,
    error,
    onClickSetReloadKey: () => setReloadKey((key) => key + 1),
    onValueChangeValue: (selectedId) => {
      const item = items.find((category) => category.id === selectedId);
      onChange(selectedId, item?.name || '');
    },
  };
}
