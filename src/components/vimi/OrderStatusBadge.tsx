import { useOrderStatusBadgeModel } from '@/features/components/vimi/OrderStatusBadge.model';
import { cn } from '@/lib/utils';
export { statusLabel } from '@/features/components/vimi/OrderStatusBadge.model';

// Consistent order status badge with Uzbek labels and semantic colors.
// Colors are only used where they communicate meaningful status.

export default function OrderStatusBadge(inputProps: Parameters<typeof useOrderStatusBadgeModel>[0]) {
  const model = useOrderStatusBadgeModel(inputProps);
  const { className, s } = model;
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', s.cls, className)}
    >
      {s.label}
    </span>
  );
}
