import { useFavoriteButtonModel } from '@/features/components/vimi/FavoriteButton.model';
import { Heart, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// Favorite toggle for a business. Optimistic UI via BuyerContext; shows a
// spinner while persisting and reverts on failure.
export default function FavoriteButton(inputProps: Parameters<typeof useFavoriteButtonModel>[0]) {
  const model = useFavoriteButtonModel(inputProps);
  const { className, fav, pending, onClick, dim, icon } = model;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-label={fav ? 'Sevimlilardan olib tashlash' : "Sevimlilarga qo'shish"}
      aria-pressed={fav}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border transition active:scale-95',
        fav
          ? 'border-primary/30 bg-primary/10 text-primary'
          : 'border-border bg-card text-muted-foreground hover:text-foreground',
        dim,
        className,
      )}
    >
      {pending ? (
        <Loader2 className={cn(icon, 'animate-spin')} />
      ) : (
        <Heart className={cn(icon, fav && 'fill-current')} />
      )}
    </button>
  );
}
