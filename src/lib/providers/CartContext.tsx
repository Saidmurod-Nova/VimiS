import { useScreenFields } from "@/lib/store/hooks/useScreenFields";
import { createContext,useContext,useCallback } from "react";
import { useAuth } from "@/lib/providers/AuthContext";
import { accountApi } from "@/lib/api/accountApi";
import { addToCart as addToCartSupabase,updateCartItemQuantity,removeCartItem,clearCart as clearCartSupabase } from "@/lib/supabase/supabaseCart";
import { getAuthErrorMessage } from "@/lib/supabase/supabase";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const query = accountApi.useCartQuery(userId || "", { skip: !userId });
  const { cart = null, items = [], business = null, branch = null, subtotal = 0, total_items: totalItems = 0 } = query.currentData || {};
  const loading = query.isFetching;
  const [{ actionError }, { actionError: setError }] = useScreenFields("CartProvider", {
    actionError: "",
  });
  const error = actionError || (query.error && 'message' in query.error ? query.error.message : "");
  const refresh = useCallback(async () => {
    setError("");
    if (userId) await query.refetch();
  }, [userId, query.refetch]);

  const addItem = useCallback(async (product_id, branch_id, quantity = 1, opts: {forceNew?:boolean} = {}) => {
    try {
      const result = await addToCartSupabase({
        product_id,
        branch_id,
        quantity,
        forceNew: !!opts.forceNew,
      });
      if (result?.conflict) return { conflict: true, current_cart: result.current_cart };
      await refresh();
      return { ok: true, quantity: result?.quantity ?? quantity };
    } catch (e) {
      setError(getAuthErrorMessage(e, 'Mahsulot savatga qo‘shilmadi.'));
      throw e;
    }
  }, [refresh]);

  const updateQuantity = useCallback(async (cart_item_id, quantity) => {
    try {
      await updateCartItemQuantity(cart_item_id, quantity);
      await refresh();
    } catch (e) {
      setError(getAuthErrorMessage(e, 'Miqdor yangilanmadi.'));
      throw e;
    }
  }, [refresh]);

  const removeItem = useCallback(async (cart_item_id) => {
    try {
      await removeCartItem(cart_item_id);
      await refresh();
    } catch (e) {
      setError(getAuthErrorMessage(e, 'Mahsulot o‘chirilmadi.'));
      throw e;
    }
  }, [refresh]);

  const clearCart = useCallback(async () => {
    try {
      await clearCartSupabase();
      await refresh();
    } catch (e) {
      setError(getAuthErrorMessage(e, 'Savat tozalanmadi.'));
      throw e;
    }
  }, [refresh]);

  return (
    <CartContext.Provider value={{ cart, items, business, branch, subtotal, totalItems, loading, error, refresh, addItem, updateQuantity, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);