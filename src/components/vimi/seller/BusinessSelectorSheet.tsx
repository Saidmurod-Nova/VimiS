import Spinner from '@/components/Spinner';
import { useBusinessSelectorSheetModel } from '@/features/components/vimi/seller/BusinessSelectorSheet.model';
import { Store, Check, Plus } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Image } from '@/components/ui/image';
import { cn } from '@/lib/utils';
import { PrimaryButton } from '../VimiButton';

// Switches the active business for the console; the provider exposes only
// businesses owned by or assigned to the signed-in user.
export default function BusinessSelectorSheet(inputProps: Parameters<typeof useBusinessSelectorSheetModel>[0]) {
  const model = useBusinessSelectorSheetModel(inputProps);
  const { selectedBusiness, triggerContent, loading, title, open, setOpen, businessList, defaultTrigger } = model;
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{triggerContent || defaultTrigger}</SheetTrigger>
      <SheetContent side="right" className="w-full p-0 sm:max-w-sm">
        <SheetHeader className="px-5 pt-6 pb-2 text-left">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription className="sr-only">
            Biznesingizni tanlang yoki yangi biznes yarating.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-2 px-4 pb-6 pt-2">
          {loading ? (
            <p role="status" className="px-3 py-6 text-center text-sm text-muted-foreground">
              <Spinner />Bizneslar yuklanmoqda...
            </p>
          ) : businessList.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">Hali biznes ochilmagan.</p>
          ) : (
            businessList.map((b) => {
              const active = selectedBusiness?.id === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={model.onClickSetOpen(b)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.99]',
                    active ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-secondary/40',
                  )}
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
                    {b.logo_url ? (
                      <Image src={b.logo_url} alt={b.name} fittingType="fill" className="h-full w-full" />
                    ) : (
                      <Store className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">{b.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{b.store_id}</span>
                  </span>
                  {active ? <Check className="h-4 w-4 text-primary" /> : null}
                </button>
              );
            })
          )}
          <PrimaryButton className="mt-2 h-12 w-full" onClick={model.onClickBusiness}>
            <Plus className="mr-1 h-4 w-4" />
            Yangi biznes
          </PrimaryButton>
        </div>
      </SheetContent>
    </Sheet>
  );
}
