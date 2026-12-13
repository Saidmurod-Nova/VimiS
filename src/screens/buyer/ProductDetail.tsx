'use client';

import Spinner from '@/components/Spinner';
import { useProductDetailModel } from '@/features/screens/buyer/ProductDetail.model';
import { ShoppingBag, MapPin, Loader2 } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import Price from '@/components/vimi/Price';
import AvailabilityBadge from '@/components/vimi/AvailabilityBadge';
import { PrimaryButton, SecondaryButton } from '@/components/vimi/VimiButton';
import { LoadingState, ErrorState } from '@/components/vimi/States';
import { Image } from '@/components/ui/image';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import ConfirmDialog from '@/components/vimi/ConfirmDialog';
import CartButton from '@/components/vimi/CartButton';

// Single product detail implementation. Supports both branch-scoped
// (/branch/:branchId/products/:productId) and branch-agnostic (/product/:productId)
// routes. Branch-specific price and availability come from getBranchCatalog;
// when multiple branches exist the buyer selects one before adding to cart.
export default function ProductDetail(inputProps: Parameters<typeof useProductDetailModel>[0]) {
  const model = useProductDetailModel(inputProps);
  if (model.variant === 0) {
    const { branchId } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Mahsulot" backTo={branchId ? `/branch/${branchId}/products` : '/'} />
        <LoadingState />
      </div>
    );
  }
  if (model.variant === 1) {
    const { branchId, details, error } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Mahsulot" backTo={branchId ? `/branch/${branchId}/products` : '/'} />
        <ErrorState title={error} onRetry={details.refetch} />
      </div>
    );
  }
  if (model.variant === 2) {
    const { details } = model;
    return <ErrorState title="Mahsulot topilmadi" onRetry={details.refetch} />;
  }
  const {
    branchId,
    details,
    product,
    business,
    branches,
    selectedBranchId,
    catalogQuery,
    catalogError,
    adding,
    conflictOpen,
    setConflictOpen,
    item,
    selectedBranch,
    onBranchChange,
    canAdd,
    onAdd,
    onConfirmConflict,
    availabilityText,
  } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-5 pb-14 lg:pb-0">
      <PageHeader
        title={product.name}
        backTo={branchId ? `/branch/${branchId}/products` : business ? `/store/${business.store_id}` : '/'}
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card lg:grid lg:grid-cols-2">
        <div className="aspect-square w-full bg-secondary lg:aspect-auto lg:min-h-[440px]">
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name} fittingType="fill" className="h-full w-full" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground/40" />
            </div>
          )}
        </div>
        <div className="space-y-3 p-4 sm:p-6 lg:p-8">
          {product.category_name && <p className="text-xs text-muted-foreground">{product.category_name}</p>}
          <p className="text-xl font-semibold">{product.name}</p>
          {business && (
            <button
              type="button"
              onClick={model.onClickStore}
              className="inline-flex items-center gap-1 text-xs text-primary"
            >
              {business.name}
            </button>
          )}
          {item ? (
            <Price value={item.effective_price} size="lg" />
          ) : (
            <p className="text-sm text-muted-foreground">{model.checking && <Spinner />}{availabilityText}</p>
          )}
          {item && (
            <AvailabilityBadge
              available={item.available}
              disabled={item.disabled}
              hasInventory={item.has_inventory}
            />
          )}
          {product.description && (
            <p className="whitespace-pre-line pt-1 text-sm text-muted-foreground">{product.description}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="product-branch">Filial</Label>
        {details.isFetching && !details.currentData ? (
          <p role="status" className="text-sm text-muted-foreground">
            <Spinner />Filiallar yuklanmoqda…
          </p>
        ) : branches.length === 0 ? (
          <p className="text-sm text-muted-foreground">Faol filiallar yo'q.</p>
        ) : (
          <Select value={selectedBranchId || ''} onValueChange={onBranchChange}>
            <SelectTrigger id="product-branch" className="h-12 rounded-xl bg-secondary/70">
              <SelectValue placeholder="Filialni tanlang" />
            </SelectTrigger>
            <SelectContent>
              {branches.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name}
                  {b.city ? ' · ' + b.city : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {catalogError ? <ErrorState title={catalogError} onRetry={catalogQuery.refetch} /> : null}
        {selectedBranch && (
          <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {[selectedBranch.city, selectedBranch.region].filter(Boolean).join(', ')}
            {selectedBranch.address ? ' · ' + selectedBranch.address : ''}
          </p>
        )}
      </div>

      {branches.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          <SecondaryButton className="h-12 w-full" disabled={!canAdd || adding} onClick={onAdd}>
            {(model.checking || (adding && !model.checkout)) && <Loader2 className="size-4 animate-spin" />}
            {canAdd ? "Savatga qo‘shish" : availabilityText}
          </SecondaryButton>
          <PrimaryButton className="h-12 w-full" disabled={!canAdd || adding} onClick={model.onOrder}>
            {adding && model.checkout && <Loader2 className="size-4 animate-spin" />}
            Buyurtma berish
          </PrimaryButton>
        </div>
      )}

      <ConfirmDialog
        open={conflictOpen}
        onOpenChange={setConflictOpen}
        title="Savatda boshqa do'kon mahsuloti bor"
        description="Joriy savatni tozalab, bu mahsulotni qo'shishni xohlaysizmi?"
        confirmText="Tozalash va qo'shish"
        destructive
        onConfirm={onConfirmConflict}
      />
      <CartButton />
    </div>
  );
}
