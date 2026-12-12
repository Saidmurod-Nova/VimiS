import { useSavedStoreCardModel } from '@/features/components/vimi/SavedStoreCard.model';
import { Image } from '@/components/ui/image';
import { Store, MapPin, Copy, Trash2, Sparkles, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import Badge from './Badge';
import FavoriteButton from './FavoriteButton';
import HoldToDeleteButton from './HoldToDeleteButton';

// Card for a saved store relationship. Shows public business info, a new-products
// indicator, favorite toggle, and actions (view, copy Store ID, remove).
export default function SavedStoreCard(inputProps: Parameters<typeof useSavedStoreCardModel>[0]) {
  const model = useSavedStoreCardModel(inputProps);
  const { onView, showRemove, className, business, location, branch_count, has_new, copyId } = model;
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-card', className)}>
      <div className="flex items-center gap-3 p-3">
        <button
          type="button"
          onClick={onView}
          className="flex min-w-0 flex-1 items-center gap-3 text-left transition active:scale-[0.99]"
        >
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
            {business.logo_url ? (
              <Image src={business.logo_url} alt={business.name} fittingType="fill" className="h-full w-full" />
            ) : (
              <Store className="h-6 w-6 text-muted-foreground" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span className="truncate text-sm font-medium text-foreground">{business.name}</span>
              {has_new && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                  <Sparkles className="h-2.5 w-2.5" />
                  Yangi
                </span>
              )}
            </span>
            <span className="mt-0.5 block truncate font-mono text-xs text-primary">{business.store_id}</span>
            <span className="mt-1 flex min-w-0 flex-col items-start gap-1.5 text-xs text-muted-foreground">
              {business.category_name && (
                <span className="max-w-full truncate">
                  <Badge variant="secondary" className="max-w-full truncate font-normal">
                    {business.category_name}
                  </Badge>
                </span>
              )}
              {location && (
                <span className="flex min-w-0 max-w-full items-start gap-1">
                  <MapPin className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="line-clamp-2 min-w-0 break-words leading-4">{location}</span>
                </span>
              )}
              {branch_count > 0 && <span className="text-muted-foreground/80">{branch_count} ta filial</span>}
            </span>
          </span>
          <span className="flex shrink-0 items-center text-muted-foreground">
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </span>
        </button>
        <FavoriteButton business={business} size="sm" />
      </div>
      <div className="flex items-center gap-2 border-t border-border px-3 py-2">
        <button
          type="button"
          onClick={copyId}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-secondary"
        >
          <Copy className="h-3.5 w-3.5" />
          ID nusxalash
        </button>
        {showRemove && (
          <HoldToDeleteButton
            onConfirm={model.onConfirmHoldToDeleteButton}
            ariaLabel={`${business.name} do‘konini saqlanganlardan o‘chirish uchun bosib ushlab turing`}
            ariaDescription="Faqat saqlanganlar ro‘yxatidan olib tashlanadi; do‘kon va buyurtmalarga ta’sir qilmaydi. O‘chirish uchun bosib ushlab turing."
            className="min-h-8 gap-1.5 rounded-lg bg-transparent px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
            O'chirish
          </HoldToDeleteButton>
        )}
      </div>
    </div>
  );
}
