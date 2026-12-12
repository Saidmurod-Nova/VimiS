import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRouter } from 'next/navigation';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect } from 'react';
import { listPublicCategories } from '@/lib/supabase/supabaseCatalog';

export function useCategoriesModel() {
  const router = useRouter();
  const revision = useTableRevision('categories');
  const [{ categories, reloadKey }, { categories: setCategories, reloadKey: setReloadKey }] = useScreenFields(
    'Categories',
    {
      categories: [],
      reloadKey: 0,
    },
  );
  const [{ loading, error }, updateView] = useDraft(
    {
      loading: true,
      error: '',
    },
    'Categories',
  );

  useEffect(() => {
    let active = true;
    const loadCategories = async () => {
      updateView({ loading: true });
      updateView({ error: '' });
      try {
        const rows = await listPublicCategories();
        if (active) {
          const next = rows || [];
          setCategories(next);
        }
      } catch (loadError) {
        if (active) updateView({ error: loadError?.message || 'Kategoriyalarni yuklab bo‘lmadi.' });
      } finally {
        if (active) updateView({ loading: false });
      }
    };
    loadCategories();
    return () => {
      active = false;
    };
  }, [reloadKey, revision]);

  return {
    categories,
    loading,
    error,
    onRetrySetReloadKey: () => setReloadKey((key) => key + 1),
    onSelectCatalog: (id) => router.push('/catalog?categoryId=' + encodeURIComponent(id)),
  };
}
