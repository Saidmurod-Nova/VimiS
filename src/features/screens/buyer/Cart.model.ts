import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/providers/CartContext';
import { useToast } from '@/components/ui/use-toast';

export function useCartModel() {
  const router = useRouter();
  const { toast } = useToast();
  const {
    cart,
    items,
    business,
    branch,
    subtotal,
    totalItems,
    loading,
    error,
    refresh,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const [{ updatingId, clearing }, updateView] = useDraft(
    {
      updatingId: null as string | null,
      clearing: false,
    },
    'Cart',
  );

  const onQty = async (item, qty) => {
    if (qty === item.quantity || updatingId) return;
    if (qty > item.stock) {
      toast({ title: `Yetarli zaxira yo'q (qoldi: ${item.stock})`, variant: 'destructive' });
      return;
    }
    updateView({ updatingId: item.cart_item_id });
    try {
      await updateQuantity(item.cart_item_id, qty);
    } catch (e) {
      toast({ title: e?.response?.data?.error || 'Yangilanmadi', variant: 'destructive' });
    } finally {
      updateView({ updatingId: null });
    }
  };

  const onRemove = async (id) => {
    try {
      await removeItem(id);
      toast({ title: "Mahsulot o'chirildi" });
    } catch (e) {
      toast({ title: e?.response?.data?.error || "O'chirib bo'lmadi", variant: 'destructive' });
    }
  };

  const onClear = async () => {
    updateView({ clearing: true });
    try {
      await clearCart();
      toast({ title: 'Savat tozalandi' });
    } catch (e) {
      toast({ title: e?.response?.data?.error || "Tozalab bo'lmadi", variant: 'destructive' });
    } finally {
      updateView({ clearing: false });
    }
  };

  const anyUnavailable = items.some((i) => !i.available);
  const goCheckout = () => {
    if (anyUnavailable) {
      toast({ title: "Ba'zi mahsulotlar mavjud emas", variant: 'destructive' });
      return;
    }
    router.push('/checkout');
  };

  if (loading && !cart) return { variant: 0 as const };
  if (error && !cart) return { variant: 1 as const, error, refresh };

  return {
    variant: 2 as const,
    cart,
    items,
    business,
    branch,
    subtotal,
    totalItems,
    updatingId,
    clearing,
    onClear,
    anyUnavailable,
    goCheckout,
    onClickSearch: () => router.push('/search'),
    onChangeItQuantity: (it) => (q) => onQty(it, q),
    onConfirmIt: (it) => () => onRemove(it.cart_item_id),
  };
}
