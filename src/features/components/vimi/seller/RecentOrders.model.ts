import { useRouter } from 'next/navigation';

export function timeAgo(iso) {
  if (!iso) return 'Sana ko‘rsatilmagan';
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return 'Sana ko‘rsatilmagan';
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'hozir';
  if (m < 60) return `${m} daq oldin`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} soat oldin`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} kun oldin`;
  return new Date(iso).toLocaleDateString('uz-UZ');
}

export function useRecentOrdersModel({ orders, businessId, onSeeAll }) {
  const router = useRouter();
  if (!orders || orders.length === 0) {
    return { variant: 0 as const };
  }
  return {
    variant: 1 as const,
    orders,
    onSeeAll,
    onClickBusiness: (o) => () => router.push(`/business/${businessId}/orders/${o.id}`),
  };
}
