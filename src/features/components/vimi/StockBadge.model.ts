import { isLowStock } from '@/lib/business/inventory';

export function useStockBadgeModel({ stock = 0, className = '' }) {
  const low = isLowStock(stock);
  const out = stock === 0;
  return { stock, className, low, out };
}
