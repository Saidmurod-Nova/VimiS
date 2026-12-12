import { useAddressesModel } from '@/features/screens/buyer/Addresses.model';
import { MapPin, Plus, Pencil, Trash2, Star, Loader2 } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import { PrimaryButton, GhostButton } from '@/components/vimi/VimiButton';
import HoldToDeleteButton from '@/components/vimi/HoldToDeleteButton';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';

export default function Addresses() {
  const model = useAddressesModel();
  const { addresses, loading, error, load, removing, defaulting } = model;
  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader title="Manzillarim" backTo={-1} />

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState title={error} onRetry={load} />
      ) : !addresses || addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="Saqlangan manzillar yo'q"
          description="Yetkazib berish uchun manzil qo'shing."
          action={
            <PrimaryButton onClick={model.onClickAddresses} className="h-10 gap-2">
              <Plus className="h-4 w-4" />
              Manzil qo'shish
            </PrimaryButton>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {addresses.map((a) => (
              <div key={a.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{a.title}</span>
                  {a.is_default && (
                    <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                      Asosiy
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{a.address}</p>
                {a.latitude != null && a.longitude != null && (
                  <p className="mt-1 text-[10px] text-muted-foreground/70">
                    {Number(a.latitude).toFixed(4)}, {Number(a.longitude).toFixed(4)}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {!a.is_default && (
                    <GhostButton
                      type="button"
                      onClick={model.onClickSetDefault(a)}
                      disabled={defaulting === a.id}
                      className="h-8 gap-1 px-2 text-xs"
                    >
                      {defaulting === a.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Star className="h-3.5 w-3.5" />
                      )}
                      Asosiy qilish
                    </GhostButton>
                  )}
                  <GhostButton
                    type="button"
                    onClick={model.onClickAddresses2(a)}
                    className="h-8 gap-1 px-2 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Tahrirlash
                  </GhostButton>
                  <HoldToDeleteButton
                    onConfirm={model.onConfirmA(a)}
                    ariaLabel={`${a.title || 'Manzil'}ni o‘chirish uchun bosib ushlab turing`}
                    ariaDescription="Avvalgi buyurtmalarga ta’sir qilmaydi. O‘chirish uchun bosib ushlab turing."
                    disabled={removing}
                    className="h-8 min-h-8 gap-1 rounded-lg px-2 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    O'chirish
                  </HoldToDeleteButton>
                </div>
              </div>
            ))}
          </div>
          <PrimaryButton onClick={model.onClickAddresses} className="h-12 w-full gap-2">
            <Plus className="h-4 w-4" />
            Yangi manzil qo'shish
          </PrimaryButton>
        </>
      )}
    </div>
  );
}
