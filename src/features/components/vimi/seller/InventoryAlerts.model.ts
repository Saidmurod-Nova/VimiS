import { useRouter } from 'next/navigation';
import { AlertTriangle, PackageX, Boxes } from 'lucide-react';

export function useInventoryAlertsModel({ inventory, businessId, branchId }) {
  const router = useRouter();
  const { outOfStock, lowStock, totalAvailable, threshold, trackedCount, items } = inventory || {};

  const summary = [
    {
      key: 'out',
      label: 'Tugagan',
      value: outOfStock || 0,
      icon: PackageX,
      tone: 'text-destructive',
      bg: 'bg-destructive/10',
    },
    {
      key: 'low',
      label: 'Kam qoldi',
      value: lowStock || 0,
      icon: AlertTriangle,
      tone: 'text-warning',
      bg: 'bg-warning/10',
    },
    {
      key: 'avail',
      label: 'Mavjud',
      value: totalAvailable || 0,
      icon: Boxes,
      tone: 'text-foreground',
      bg: 'bg-secondary',
    },
  ];

  const goInventory = () => {
    if (branchId && branchId !== 'all') {
      router.push(`/business/${businessId}/branches/${branchId}/inventory`);
    } else {
      router.push(`/business/${businessId}/products`);
    }
  };

  return { threshold, trackedCount, items, summary, goInventory };
}
