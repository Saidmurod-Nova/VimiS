import { useProductPerformanceModel } from '@/features/components/vimi/seller/ProductPerformance.model';
import { Image } from '@/components/ui/image';
import { Package } from 'lucide-react';
import { formatSoM } from '@/lib/business/inventory';
import { EmptyState } from '../States';

// Product performance from completed OrderItem snapshots: quantity sold,
// completed revenue, and current stock. Clicking opens the product detail.
export default function ProductPerformance(inputProps: Parameters<typeof useProductPerformanceModel>[0]) {
  const model = useProductPerformanceModel(inputProps);
  if (model.variant === 0) {
    return (
      <EmptyState icon={Package} title="Sotuv yo'q" description="Tanlangan davrda sotilgan mahsulotlar yo'q." />
    );
  }
  const { products } = model;
  return (
    <div className="space-y-2">
      {products.map((p, i) => (
        <button
          key={(p.productId || p.name) + i}
          type="button"
          onClick={model.onClickBusiness(p)}
          className="flex w-full items-center gap-3 border-b border-border bg-card px-3 py-3 text-left transition last:border-b-0 hover:bg-secondary/40"
        >
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
            {p.image_url ? (
              <Image src={p.image_url} alt={p.name} fittingType="fill" className="h-full w-full" />
            ) : (
              <Package className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-foreground">{p.name}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {p.quantitySold} dona sotildi
              {p.currentStock != null ? ` · zaxira: ${p.currentStock}` : ''}
            </span>
          </span>
          <span className="text-right">
            <span className="block font-display text-sm font-semibold tabular-nums">{formatSoM(p.revenue)}</span>
            <span className="block text-xs font-normal text-muted-foreground">so'm</span>
          </span>
        </button>
      ))}
    </div>
  );
}
