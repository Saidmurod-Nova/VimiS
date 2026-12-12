import { usePriceModel } from '@/features/components/vimi/Price.model';
import { cn } from '@/lib/utils';

export default function Price(inputProps: Parameters<typeof usePriceModel>[0]) {
  const model = usePriceModel(inputProps);
  const { currency, size, className, formatted, sizes } = model;
  return (
    <div className={cn('flex items-baseline gap-1 font-display font-semibold tabular-nums', className)}>
      <span className={sizes[size]}>{formatted}</span>
      <span className="text-xs font-normal text-muted-foreground">{currency}</span>
    </div>
  );
}
