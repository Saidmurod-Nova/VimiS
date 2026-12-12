import { Check, X, Pause } from 'lucide-react';

export function useAvailabilityBadgeModel({ available, disabled, hasInventory = true, className = undefined }) {
  let Icon = Check,
    tone = 'text-success',
    label = 'Mavjud';
  if (!hasInventory) {
    Icon = X;
    tone = 'text-muted-foreground';
    label = 'Mavjud emas';
  } else if (disabled) {
    Icon = Pause;
    tone = 'text-warning';
    label = 'Hozir sotuvda emas';
  } else if (!available) {
    Icon = X;
    tone = 'text-muted-foreground';
    label = 'Mavjud emas';
  }
  return { className, Icon, tone, label };
}
