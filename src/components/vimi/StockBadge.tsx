import { useStockBadgeModel } from '@/features/components/vimi/StockBadge.model';
import { cn } from '@/lib/utils';
import { formatSoM } from '@/lib/business/inventory';

// Compact stock display with restrained low-stock emphasis.
export default function StockBadge(inputProps: Parameters<typeof useStockBadgeModel>[0]) {
  const model = useStockBadgeModel(inputProps);
  const { stock, className, low, out } = model;
  return (
    <span
      className={cn(
        'inline-flex items-baseline gap-1 text-sm font-medium tabular-nums',
        low ? 'text-warning' : out ? 'text-muted-foreground' : 'text-foreground',
        className,
      )}
    >
      {low && <span className="text-xs font-normal text-warning">Kam qoldi ·</span>}
      {out && <span className="text-xs font-normal text-muted-foreground">Tugagan ·</span>}
      {formatSoM(stock)} dona
    </span>
  );
}
