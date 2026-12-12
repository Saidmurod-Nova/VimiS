import { useDraft } from '@/lib/store/hooks/useDraft';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useBusinessesModel() {
  const { businesses, loading, error, refresh } = useBusiness();
  const [{ search }, updateView] = useDraft(
    {
      search: '',
    },
    'Businesses',
  );
  const filteredBusinesses = businesses.filter((business) => {
    const query = search.trim().toLocaleLowerCase();
    return (
      !query ||
      [business.name, business.category_name, business.description]
        .filter(Boolean)
        .some((value) => value.toLocaleLowerCase().includes(query))
    );
  });

  return {
    businesses,
    loading,
    error,
    refresh,
    search,
    filteredBusinesses,
    onChangeSearch: (event) => updateView({ search: event.target.value }),
  };
}
