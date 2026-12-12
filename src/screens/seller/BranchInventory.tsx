import { useBranchInventoryModel } from '@/features/screens/seller/BranchInventory.model';
import { Package } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import { SearchBar } from '@/components/vimi/VimiInput';
import StockBadge from '@/components/vimi/StockBadge';
import AvailabilityBadge from '@/components/vimi/AvailabilityBadge';
import { LoadingState, EmptyState, ErrorState } from '@/components/vimi/States';
import InventoryEditSheet from '@/components/vimi/InventoryEditSheet';
import { Image } from '@/components/ui/image';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

const FILTERS = [
  { value: 'all', label: 'Barchasi' },
  { value: 'available', label: 'Mavjud' },
  { value: 'out', label: 'Tugagan' },
  { value: 'low', label: 'Kam qolgan' },
  { value: 'disabled', label: "O'chirilgan" },
];

export default function BranchInventory() {
  const model = useBranchInventoryModel();
  if (model.variant === 0) {
    const { branchId, businessId } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Inventar" backTo={`/business/${businessId}/branches/${branchId}`} />
        <LoadingState />
      </div>
    );
  }
  if (model.variant === 1) {
    const { branchId, businessId, error } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Inventar" backTo={`/business/${businessId}/branches/${branchId}`} />
        <ErrorState title={error} />
      </div>
    );
  }
  if (model.variant === 2) {
    const { businessId } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Inventar" backTo={`/business/${businessId}`} />
        <EmptyState title="Filial topilmadi" />
      </div>
    );
  }
  const {
    id,
    branchId,
    businessId,
    branch,
    inventory,
    filter,
    editProduct,
    setFilter,
    search,
    invByProduct,
    rows,
  } = model;
  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="Inventar"
        subtitle={branch.name}
        backTo={`/business/${businessId}/branches/${branchId}`}
      />
      <SearchBar value={search} onChange={model.onChangeSearch} placeholder="Mahsulot nomi" />
      <Select value={filter} onValueChange={setFilter}>
        <SelectTrigger className="h-10 rounded-xl bg-secondary/70">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FILTERS.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {rows.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Bu filialda mahsulot mavjud emas"
          description="Mahsulotni filialga qo'shing."
        />
      ) : (
        <div className="space-y-2">
          {rows.map(({ product, inv }) => (
            <button
              key={product.id}
              type="button"
              onClick={model.onClickSetEditProduct(product)}
              className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left transition active:scale-[0.99]"
            >
              <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-secondary">
                {product.image_url ? (
                  <Image src={product.image_url} alt={product.name} fittingType="fill" className="h-full w-full" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center">
                    <Package className="h-4 w-4 text-muted-foreground/50" />
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{product.name}</span>
                {inv ? (
                  <StockBadge stock={inv.stock || 0} className="mt-0.5" />
                ) : (
                  <span className="text-xs text-muted-foreground">Qo'shilmagan</span>
                )}
              </span>
              <span className="shrink-0">
                {inv ? (
                  <AvailabilityBadge
                    available={inv.is_available !== false && (inv.stock || 0) > 0}
                    disabled={inv.is_available === false}
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}

      {editProduct && (
        <InventoryEditSheet
          open={!!editProduct}
          onOpenChange={model.onOpenChangeEditProduct}
          branch={branch}
          product={editProduct}
          inventory={invByProduct[editProduct.id]}
          onSaved={model.onSavedEditProduct}
        />
      )}
    </div>
  );
}
