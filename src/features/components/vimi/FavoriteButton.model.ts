import { useDraft } from '@/lib/store/hooks/useDraft';
import { useBuyer } from '@/lib/providers/BuyerContext';

export function useFavoriteButtonModel({ business, className = undefined, size = 'md' }) {
  const { isFavorite, toggleFavorite } = useBuyer();
  const fav = isFavorite(business.id);
  const [{ pending }, updateView] = useDraft(
    {
      pending: false,
    },
    'FavoriteButton',
  );
  const onClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (pending) return;
    updateView({ pending: true });
    try {
      await toggleFavorite(business.id, business);
    } catch {
      /* error handled by context revert */
    } finally {
      updateView({ pending: false });
    }
  };
  const dim = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  const icon = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  return { className, fav, pending, onClick, dim, icon };
}
