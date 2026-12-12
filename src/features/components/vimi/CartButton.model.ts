import { useCart } from '@/lib/providers/CartContext';

export function useCartButtonModel({ className = undefined }) {
  const { totalItems } = useCart();
  return { className, totalItems };
}
