'use client';

import { useBranchProductsModel } from '@/features/screens/buyer/BranchProducts.model';
import { Package, ChevronRight } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import ProductCard from '@/components/vimi/ProductCard';
import AvailabilityBadge from '@/components/vimi/AvailabilityBadge';
import { LoadingState, EmptyState, ErrorState } from '@/components/vimi/States';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import CartButton from '@/components/vimi/CartButton';

export default function BranchProducts() {
  const model = useBranchProductsModel();
  if (model.variant === 0) {
    const { branchId } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Mahsulotlar" backTo={`/branch/${branchId}`} />
        <LoadingState />
      </div>
    );
  }
  if (model.variant === 1) {
    const { branchId, refetch } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Mahsulotlar" backTo={`/branch/${branchId}`} />
        <ErrorState title="Katalog yuklanmadi" onRetry={refetch} />
      </div>
    );
  }
  const { branchId, category, setCategory, categories, items, branch, business } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader title={branch.name} backTo={`/branch/${branchId}`} />
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
        <span className="text-sm text-muted-foreground">{business.name}</span>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">{branch.name}</span>
      </div>

      {categories.length > 0 && (
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="h-10 rounded-xl bg-secondary/70">
            <SelectValue placeholder="Kategoriya" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barchasi</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Hozircha mahsulotlar yo'q"
          description="Bu filialda hozircha mahsulot mavjud emas."
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((item) => (
            <ProductCard
              key={item.product_id}
              name={item.name}
              price={item.effective_price}
              image={item.image_url}
              category={item.category_name || null}
              storeName={item.business_name || null}
              description={item.description || null}
              onClick={model.onClickItemName(item)}
              availability={
                <AvailabilityBadge
                  available={item.available}
                  disabled={item.disabled}
                  hasInventory={item.has_inventory}
                  className="text-xs"
                />
              }
            />
          ))}
        </div>
      )}
      <CartButton />
    </div>
  );
}
