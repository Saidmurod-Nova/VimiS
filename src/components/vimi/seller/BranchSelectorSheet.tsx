import { useBranchSelectorSheetModel } from '@/features/components/vimi/seller/BranchSelectorSheet.model';
import { MapPin, Check, Plus } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { PrimaryButton } from '../VimiButton';

// Branch selector for the seller console. Includes an "All branches" option;
// selecting a specific branch scopes all branch-dependent metrics. When the
// business has a single active branch it is selected by default upstream.
export default function BranchSelectorSheet(inputProps: Parameters<typeof useBranchSelectorSheetModel>[0]) {
  const model = useBranchSelectorSheetModel(inputProps);
  const { branches, selectedId, onAddBranch, open, setOpen, trigger } = model;
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="bottom" className="p-0 sm:max-w-md sm:mx-auto sm:rounded-t-2xl">
        <SheetHeader className="px-5 pt-6 pb-2 text-left">
          <SheetTitle>Filialni tanlash</SheetTitle>
        </SheetHeader>
        <div className="max-h-[60vh] space-y-2 overflow-y-auto px-4 pb-2 pt-2">
          <button
            type="button"
            onClick={model.onClickSetOpen}
            className={cn(
              'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.99]',
              selectedId === 'all' || !selectedId
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:bg-secondary/40',
            )}
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
              <MapPin className="h-4 w-4 text-foreground" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-foreground">Barcha filiallar</span>
              <span className="block text-xs text-muted-foreground">Barcha faol filiallar bo‘yicha</span>
            </span>
            {(selectedId === 'all' || !selectedId) && <Check className="h-4 w-4 text-primary" />}
          </button>
          {(branches || []).map((b) => {
            const active = selectedId === b.id;
            const area = [b.city, b.region].filter(Boolean).join(', ');
            return (
              <button
                key={b.id}
                type="button"
                onClick={model.onClickSetOpen2(b)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.99]',
                  active ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-secondary/40',
                  !b.is_active && 'opacity-60',
                )}
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
                  <MapPin className="h-4 w-4 text-foreground" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-foreground">{b.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {area || 'Manzil ko‘rsatilmagan'}
                  </span>
                </span>
                {active ? <Check className="h-4 w-4 text-primary" /> : null}
              </button>
            );
          })}
        </div>
        {onAddBranch && (
          <div className="border-t border-border px-4 py-4">
            <PrimaryButton className="h-12 w-full" onClick={model.onClickSetOpen3}>
              <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
              Filial qo‘shish
            </PrimaryButton>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
