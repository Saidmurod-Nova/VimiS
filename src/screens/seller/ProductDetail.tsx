import { useProductDetailModel } from '@/features/screens/seller/ProductDetail.model';
import { Plus, Pencil, Archive, AlertCircle, Store } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import Price from '@/components/vimi/Price';
import StockBadge from '@/components/vimi/StockBadge';
import { PrimaryButton, SecondaryButton, GhostButton } from '@/components/vimi/VimiButton';
import { LoadingState, EmptyState } from '@/components/vimi/States';
import InventoryEditSheet from '@/components/vimi/InventoryEditSheet';
import BranchAssignSheet from '@/components/vimi/BranchAssignSheet';
import { Image } from '@/components/ui/image';
import { formatSoM, effectivePrice } from '@/lib/business/inventory';

export default function ProductDetail() {
  const model = useProductDetailModel();
  if (model.variant === 0) {
    const { productsPath } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Mahsulot" backTo={productsPath} />
        <LoadingState />
      </div>
    );
  }
  if (model.variant === 1) {
    const { productsPath } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Mahsulot" backTo={productsPath} />
        <EmptyState title="Mahsulot topilmadi" />
      </div>
    );
  }
  const {
    id,
    product,
    branches,
    inventory,
    editBranch,
    assignOpen,
    setAssignOpen,
    toggling,
    load,
    invByBranch,
    toggleActive,
    productsPath,
    assignedCount,
  } = model;
  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title={product.name}
        backTo={productsPath}
        action={<GhostButton icon={Pencil} label="Tahrirlash" onClick={model.onClickGhostButton} />}
      />

      {!product.is_active && (
        <div className="flex items-center gap-2 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm">
          <AlertCircle className="h-5 w-5 text-warning" />
          Mahsulot faol emas — xaridorlar ko'rolmaydi.
        </div>
      )}

      <div className="flex gap-4 rounded-2xl border border-border bg-card p-4">
        <span className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-secondary">
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name} fittingType="fill" className="h-full w-full" />
          ) : (
            <span className="flex h-full w-full items-center justify-center">
              <Store className="h-8 w-8 text-muted-foreground/50" />
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          {product.category_name && <p className="text-xs text-muted-foreground">{product.category_name}</p>}
          <h2 className="text-lg font-semibold">{product.name}</h2>
          <Price value={product.price} size="md" className="mt-1" />
          {product.description && (
            <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{product.description}</p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <SecondaryButton className="h-11 flex-1" onClick={model.onClickGhostButton}>
          <Pencil className="mr-1.5 h-4 w-4" />
          Tahrirlash
        </SecondaryButton>
        <SecondaryButton className="h-11 flex-1" disabled={toggling} onClick={toggleActive}>
          <Archive className="mr-1.5 h-4 w-4" />
          {product.is_active ? 'Arxivlash' : 'Faollashtirish'}
        </SecondaryButton>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">
            Filiallar · {assignedCount}/{branches.length}
          </h3>
          <PrimaryButton className="h-9" onClick={model.onClickSetAssignOpen}>
            <Plus className="mr-1 h-4 w-4" />
            Filialga qo'shish
          </PrimaryButton>
        </div>

        {branches.length === 0 ? (
          <EmptyState icon={Store} title="Filiallar yo'q" description="Avval biznesga filial qo'shing." />
        ) : (
          <div className="space-y-2">
            {branches.map((b) => {
              const inv = invByBranch[b.id];
              const eff = inv ? effectivePrice(product, inv) : product.price;
              return (
                <div key={b.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{b.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {[b.city, b.region].filter(Boolean).join(', ')}
                    </p>
                    {inv ? (
                      <div className="mt-1 flex items-center gap-3">
                        <StockBadge stock={inv.stock || 0} />
                        {inv.price_override != null && (
                          <span className="text-xs text-muted-foreground">Narx: {formatSoM(eff)} so'm</span>
                        )}
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-muted-foreground">Bu filialda mavjud emas</p>
                    )}
                  </div>
                  {inv ? (
                    <SecondaryButton className="h-9" onClick={model.onClickSetEditBranch(b)}>
                      Boshqarish
                    </SecondaryButton>
                  ) : (
                    <PrimaryButton className="h-9" onClick={model.onClickSetEditBranch(b)}>
                      Qo'shish
                    </PrimaryButton>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editBranch && (
        <InventoryEditSheet
          open={!!editBranch}
          onOpenChange={model.onOpenChangeEditBranch}
          branch={editBranch}
          product={product}
          inventory={invByBranch[editBranch.id]}
          onSaved={model.onSavedEditBranch}
        />
      )}
      <BranchAssignSheet
        open={assignOpen}
        onOpenChange={setAssignOpen}
        product={product}
        branches={branches}
        inventoryByBranch={invByBranch}
        onAssigned={load}
      />
    </div>
  );
}
