import { useAvailabilityBadgeModel } from '@/features/components/vimi/AvailabilityBadge.model';
import { cn } from '@/lib/utils';

// Distinguishes the three availability states (spec §17).
export default function AvailabilityBadge(inputProps: Parameters<typeof useAvailabilityBadgeModel>[0]) {
  const model = useAvailabilityBadgeModel(inputProps);
  const { className, Icon, tone, label } = model;
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm font-medium', tone, className)}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </span>
  );
}
