import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useEffect } from 'react';
import { listProductCategories } from '@/lib/supabase/supabaseCatalog';

export function useProductCategorySelectModel({ businessId, value, onChange, label = 'Kategoriya' }) {
  const [{ items }, { items: setItems }] = useScreenFields('ProductCategorySelect', {
    items: [],
  });
  const [{ loading }, updateView] = useDraft(
    {
      loading: true,
    },
    'ProductCategorySelect',
  );

  useEffect(() => {
    if (!businessId) {
      setItems([]);
      updateView({ loading: false });
      return;
    }
    updateView({ loading: true });
    listProductCategories(businessId)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => updateView({ loading: false }));
  }, [businessId]);

  return { value, onChange, label, items, loading };
}
