import { useBranchDetailModel } from '@/features/screens/seller/BranchDetail.model';
import { Navigation2, Pencil, Package } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import StatusBadge from '@/components/vimi/StatusBadge';
import dynamic from 'next/dynamic';
import ConfirmDialog from '@/components/vimi/ConfirmDialog';
import { SecondaryButton } from '@/components/vimi/VimiButton';
import { LoadingState, EmptyState, ErrorState } from '@/components/vimi/States';
const MapView = dynamic(() => import('@/components/vimi/MapView'), { ssr: false });

export default function BranchDetail() {
  const model = useBranchDetailModel();
  if (model.variant === 0) {
    const { ownerBusinessId } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Filial" backTo={`/business/${ownerBusinessId}/settings`} />
        <LoadingState />
      </div>
    );
  }
  if (model.variant === 1) {
    const { ownerBusinessId, error } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Filial" backTo={`/business/${ownerBusinessId}/settings`} />
        <ErrorState title={error} />
      </div>
    );
  }
  if (model.variant === 2) {
    const { ownerBusinessId } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Filial" backTo={`/business/${ownerBusinessId}/settings`} />
        <EmptyState title="Filial topilmadi" />
      </div>
    );
  }
  const { ownerBusinessId, branch, confirm, setConfirm, saving, toggleActive, rows } = model;
  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title={branch.name}
        backTo={`/business/${ownerBusinessId}/settings`}
        action={
          <SecondaryButton className="h-10" onClick={model.onClickBusiness}>
            <Pencil className="mr-1 h-4 w-4" />
            Tahrirlash
          </SecondaryButton>
        }
      />
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-4">
        <div>
          <h2 className="text-lg font-semibold">{branch.name}</h2>
          <p className="text-xs text-muted-foreground">
            {[branch.city, branch.region].filter(Boolean).join(', ')}
          </p>
        </div>
        <StatusBadge active={branch.is_active} />
      </div>
      <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary">
              <r.icon className="h-4 w-4 text-foreground" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">{r.label}</p>
              <p className="text-sm font-medium">{r.value}</p>
            </div>
          </div>
        ))}
        <div className="flex items-start gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary">
            <Navigation2 className="h-4 w-4 text-foreground" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Koordinalar</p>
            <p className="text-sm font-medium tabular-nums">
              {branch.latitude?.toFixed(5)}, {branch.longitude?.toFixed(5)}
            </p>
          </div>
        </div>
      </div>
      {branch.latitude && branch.longitude && <MapView branches={[branch]} />}
      {branch.is_active && (
        <SecondaryButton className="h-12 w-full" onClick={model.onClickBusiness2}>
          <Package className="mr-1.5 h-4 w-4" />
          Inventarni boshqarish
        </SecondaryButton>
      )}
      <div className="flex gap-3">
        <SecondaryButton className="h-12 flex-1" onClick={model.onClickOpenInMaps}>
          <Navigation2 className="mr-1.5 h-4 w-4" />
          Xaritada ochish
        </SecondaryButton>
        <SecondaryButton className="h-12 flex-1" onClick={model.onClickSetConfirm} disabled={saving}>
          {branch.is_active ? 'Faolsizlantirish' : 'Faollashtirish'}
        </SecondaryButton>
      </div>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={branch.is_active ? 'Filialni faolsizlantirmoqchimisiz?' : 'Filialni faollashtirmoqchimisiz?'}
        description={
          branch.is_active
            ? "Xaridorlarga ko'rinmaydi, yangi buyurtmalar to'xtaydi. Tarixiy ma'lumotlar saqlanadi."
            : 'Filial yana xaridorlarga ochiladi.'
        }
        confirmText={branch.is_active ? 'Faolsizlantirish' : 'Faollashtirish'}
        destructive={branch.is_active}
        onConfirm={toggleActive}
      />
    </div>
  );
}
