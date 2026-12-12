import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { Store, ChevronDown } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { useRouter } from 'next/navigation';

export function useBusinessSelectorSheetModel({
  businesses,
  selectedBusiness,
  onSelect,
  triggerClassName = undefined,
  triggerContent = undefined,
  loading = false,
  title = 'Biznesni tanlash',
}) {
  const [{ open }, { open: setOpen }] = useScreenFields('BusinessSelectorSheet', {
    open: false,
  });
  const router = useRouter();
  const businessList = businesses || [];

  const defaultTrigger = (
    <button
      type="button"
      aria-label={`Biznesni tanlash: ${selectedBusiness?.name || 'Biznes tanlang'}`}
      className={`flex min-w-0 items-center gap-2.5 rounded-2xl border border-border bg-card p-2 pr-3 text-left transition active:scale-[0.99] ${triggerClassName || ''}`}
    >
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
        {selectedBusiness?.logo_url ? (
          <Image
            src={selectedBusiness.logo_url}
            alt={selectedBusiness.name}
            fittingType="fill"
            className="h-full w-full"
          />
        ) : (
          <Store className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-foreground">
          {selectedBusiness?.name || 'Biznes tanlang'}
        </span>
        <span className="block truncate text-xs text-muted-foreground">{selectedBusiness?.store_id || '—'}</span>
      </span>
      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );

  return {
    selectedBusiness,
    triggerContent,
    loading,
    title,
    open,
    setOpen,
    businessList,
    defaultTrigger,
    onClickSetOpen: (b) => () => {
      onSelect(b.id);
      setOpen(false);
    },
    onClickBusiness: () => {
      setOpen(false);
      router.push('/business/new');
    },
  };
}
