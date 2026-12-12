import { CheckCircle2, Clock3, Package, PackageCheck, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const STATUS_ICON = {
  pending: Clock3,
  accepted: CheckCircle2,
  preparing: Package,
  delivering: Package,
  completed: PackageCheck,
  cancelled: XCircle,
};

export function useOrderCardModel({
  orderId,
  number,
  status,
  total,
  date,
  itemCount,
  businessName,
  branchName,
  address,
  paymentMethod,
  onClick = undefined,
  className = undefined,
}) {
  const router = useRouter();
  const StatusIcon = STATUS_ICON[status] || Package;

  return {
    number,
    status,
    total,
    date,
    itemCount,
    businessName,
    branchName,
    address,
    paymentMethod,
    onClick,
    className,
    StatusIcon,
    onClickOrders: (event) => {
      onClick?.(event);
      router.push(`/orders/${orderId}`);
    },
  };
}
