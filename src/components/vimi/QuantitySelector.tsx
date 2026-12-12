import { useQuantitySelectorModel } from '@/features/components/vimi/QuantitySelector.model';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function QuantitySelector(inputProps: Parameters<typeof useQuantitySelectorModel>[0]) {
  const model = useQuantitySelectorModel(inputProps);
  const { value, min, max, dims } = model;
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-secondary p-1">
      <button
        type="button"
        onClick={model.onClickButton}
        disabled={value <= min}
        aria-label="Kamaytirish"
        className={cn(
          'inline-flex items-center justify-center rounded-full bg-background transition active:scale-95',
          dims,
        )}
      >
        <Minus className="w-4 h-4" aria-hidden="true" />
      </button>
      <span className="min-w-6 text-center text-sm font-medium tabular-nums">{value}</span>
      <button
        type="button"
        onClick={model.onClickButton2}
        disabled={value >= max}
        aria-label="Ko'paytirish"
        className={cn(
          'inline-flex items-center justify-center rounded-full bg-background transition active:scale-95',
          dims,
        )}
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
