import { useToast } from '@/components/ui/use-toast';

export function useSavedStoreCardModel({ entry, onView, onRemove = undefined, showRemove = true, className }) {
  const { toast } = useToast();
  const { business, location, branch_count, has_new, saved } = entry;

  const copyId = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard
      ?.writeText(business.store_id)
      .then(() => toast({ title: 'ID nusxalandi', description: business.store_id }));
  };

  return {
    onView,
    showRemove,
    className,
    business,
    location,
    branch_count,
    has_new,
    copyId,
    onConfirmHoldToDeleteButton: () => onRemove?.(saved.id),
  };
}
