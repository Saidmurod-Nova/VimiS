import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/supabase';

export const statusLabels = {
  pending: 'Kutilmoqda',
  accepted: 'Qabul qilindi',
  preparing: 'Tayyorlanmoqda',
  completed: 'Yakunlandi',
  cancelled: 'Bekor qilindi',
};
export type TelegramMiniAppBridge = { initData: string; ready?(): void; expand?(): void; close?(): void };
export function getTelegramWebApp() {
  if (typeof window === 'undefined') return undefined;
  return (window as Window & { Telegram?: { WebApp?: TelegramMiniAppBridge } }).Telegram?.WebApp;
}
export function money(value) {
  return `${new Intl.NumberFormat('uz-UZ').format(Number(value) || 0)} so'm`;
}
export function availableActions(status) {
  if (status === 'pending') {
    return [
      { status: 'accepted', label: 'Qabul qilish' },
      { status: 'cancelled', label: 'Rad etish' },
    ];
  }
  if (status === 'accepted') {
    return [
      { status: 'preparing', label: 'Tayyorlash' },
      { status: 'cancelled', label: 'Bekor qilish' },
    ];
  }
  if (status === 'preparing') return [{ status: 'completed', label: 'Yakunlash' }];
  return [];
}

export function useTelegramMiniAppModel({ botType }) {
  const telegramApp = getTelegramWebApp();
  const [
    {
      data,
      tab,
      search,
      categoryId,
      selectedBranches,
      selectedAddressId,
      addressTitle,
      addressText,
      editPhone,
      phone,
      notes,
      loading,
      busy,
      error,
      notice,
    },
    {
      data: setData,
      tab: setTab,
      search: setSearch,
      categoryId: setCategoryId,
      selectedBranches: setSelectedBranches,
      selectedAddressId: setSelectedAddressId,
      addressTitle: setAddressTitle,
      addressText: setAddressText,
      editPhone: setEditPhone,
      phone: setPhone,
      notes: setNotes,
      loading: setLoading,
      busy: setBusy,
      error: setError,
      notice: setNotice,
    },
  ] = useScreenFields('TelegramMiniApp', {
    data: null,
    tab: botType === 'seller' ? 'orders' : 'catalog',
    search: '',
    categoryId: '',
    selectedBranches: {},
    selectedAddressId: '',
    addressTitle: 'Uy',
    addressText: '',
    editPhone: false,
    phone: '',
    notes: '',
    loading: true,
    busy: '',
    error: '',
    notice: '',
  });
  const selectedAddressIdRef = useRef('');

  useEffect(() => {
    selectedAddressIdRef.current = selectedAddressId;
  }, [selectedAddressId]);

  const invoke = useCallback(
    async (action, payload = {}) => {
      const initData = getTelegramWebApp()?.initData;
      if (!initData) throw new Error("Ilovani Telegram botidan oching. Telegram tasdiqlash ma'lumoti topilmadi.");
      if (!isSupabaseConfigured || !supabase) throw new Error('VimiS serveri sozlanmagan.');
      const { data: result, error: invokeError } = await supabase.functions.invoke('telegram-miniapp', {
        body: { bot_type: botType, action, init_data: initData, ...payload },
      });
      if (invokeError) {
        let message = invokeError.message || "So'rov bajarilmadi.";
        if (invokeError.context instanceof Response) {
          try {
            const responseBody = await invokeError.context.clone().json();
            if (typeof responseBody?.error === 'string') message = responseBody.error;
          } catch {
            message = invokeError.message || "So'rov bajarilmadi.";
          }
        }
        throw new Error(message);
      }
      if (result?.error) throw new Error(result.error);
      if (!result || !('data' in result)) throw new Error("Server javobi noto'g'ri.");
      return result.data;
    },
    [botType],
  );

  const reload = useCallback(async () => {
    const result = await invoke('bootstrap');
    setData(result);
    setPhone((current) => current || result.profile?.phone || '');
    if (
      !selectedAddressIdRef.current ||
      !(result.addresses || []).some((address) => address.id === selectedAddressIdRef.current)
    ) {
      setSelectedAddressId(
        result.addresses?.find((address) => address.is_default)?.id || result.addresses?.[0]?.id || '',
      );
    }
    return result;
  }, [invoke]);

  useEffect(() => {
    telegramApp?.ready?.();
    telegramApp?.expand?.();
    let active = true;
    reload()
      .catch((loadError) => {
        if (active) setError(loadError.message || "Ilovani yuklab bo'lmadi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reload, telegramApp]);

  const products = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return (data?.catalog?.products || []).filter((product) => {
      const matchesCategory =
        !categoryId || product.category_id === categoryId || product.business?.category_id === categoryId;
      const haystack =
        `${product.name} ${product.business?.name || ''} ${product.category_name || ''}`.toLocaleLowerCase();
      return matchesCategory && (!term || haystack.includes(term));
    });
  }, [categoryId, data?.catalog?.products, search]);

  const runAction = async (key, action, payload, successMessage = '') => {
    setBusy(key);
    setError('');
    setNotice('');
    try {
      const result = await invoke(action, payload);
      if (result?.conflict && action === 'add_to_cart') {
        const replaceCart = window.confirm(
          "Savat boshqa do'konga tegishli. Uni yangi do'kon mahsulotlari bilan almashtiraymi?",
        );
        if (!replaceCart) return;
        await invoke(action, { ...payload, force_new: true });
      }
      if (successMessage) setNotice(successMessage);
      await reload();
    } catch (actionError) {
      setError(actionError.message || "Amal bajarilmadi. Qayta urinib ko'ring.");
    } finally {
      setBusy('');
    }
  };

  const addAddress = async () => {
    if (!addressText.trim()) {
      setError('Yetkazib berish manzilini kiriting.');
      return;
    }
    setBusy('address');
    setError('');
    try {
      const address = await invoke('create_address', {
        title: addressTitle,
        address: addressText.trim(),
      });
      setSelectedAddressId(address.id);
      setAddressText('');
      setNotice('Manzil saqlandi.');
      await reload();
      setSelectedAddressId(address.id);
    } catch (addressError) {
      setError(addressError.message || 'Manzil saqlanmadi.');
    } finally {
      setBusy('');
    }
  };

  const unavailableInCart = data?.cart?.items?.some((item) => !item.available || item.quantity > item.stock);

  const placeOrder = async () => {
    const cart = data?.cart;
    if (!cart?.cart || cart.items.length === 0) {
      setError("Savat bo'sh.");
      return;
    }
    if (unavailableInCart) {
      setError("Savatdagi ayrim mahsulotlar mavjud emas yoki qoldig'i yetarli emas.");
      return;
    }
    if (!phone.trim()) {
      setError('Buyurtma uchun telefon raqamingizni kiriting.');
      return;
    }
    if (!selectedAddressId) {
      setError("Avval yetkazib berish manzilini qo'shing va tanlang.");
      return;
    }
    setBusy('checkout');
    setError('');
    setNotice('');
    try {
      await invoke('update_phone', { phone });
      const order = await invoke('checkout', {
        cart_id: cart.cart.id,
        address_id: selectedAddressId,
        notes,
      });
      setNotice(`Buyurtma #${order.order_number} qabul qilindi.`);
      setTab('orders');
      await reload();
    } catch (checkoutError) {
      setError(checkoutError.message || 'Buyurtma yaratilmadi.');
    } finally {
      setBusy('');
    }
  };

  if (loading) {
    return { variant: 0 as const };
  }

  if (!data) {
    return { variant: 1 as const, error, onClickButton: () => telegramApp?.close?.() };
  }

  return {
    variant: 2 as const,
    botType,
    telegramApp,
    data,
    tab,
    search,
    categoryId,
    selectedBranches,
    selectedAddressId,
    addressTitle,
    addressText,
    editPhone,
    phone,
    notes,
    loading,
    busy,
    error,
    notice,
    products,
    addAddress,
    unavailableInCart,
    placeOrder,
    onClickButton: () => telegramApp.close(),
    onClickSetTab: (item) => () => setTab(item.id),
    onChangeSearch: (event) => setSearch(event.target.value),
    onClickSetCategoryId: () => setCategoryId(''),
    onClickSetCategoryId2: (category) => () => setCategoryId(category.id),
    onChangeBranchId: (product) => (event) =>
      setSelectedBranches((current) => ({ ...current, [product.id]: event.target.value })),
    onClickBranch: (branch, product) => () =>
      runAction(
        `add-${product.id}`,
        'add_to_cart',
        {
          product_id: product.id,
          branch_id: branch?.branch_id,
          quantity: 1,
        },
        "Mahsulot savatga qo'shildi.",
      ),
    onClickItem: (item) => () =>
      runAction(item.cart_item_id, 'update_cart', {
        cart_action: 'update',
        cart_item_id: item.cart_item_id,
        quantity: item.quantity - 1,
      }),
    onClickItem2: (item) => () =>
      runAction(item.cart_item_id, 'update_cart', {
        cart_action: 'update',
        cart_item_id: item.cart_item_id,
        quantity: item.quantity + 1,
      }),
    onConfirmItem: (item) => () =>
      runAction(item.cart_item_id, 'update_cart', {
        cart_action: 'remove',
        cart_item_id: item.cart_item_id,
      }),
    onEditPhone: () => setEditPhone(true),
    onChangePhone: (event) => setPhone(event.target.value),
    onClickSetSelectedAddressId: (address) => () => setSelectedAddressId(address.id),
    onChangeAddressTitle: (event) => setAddressTitle(event.target.value),
    onChangeAddressText: (event) => setAddressText(event.target.value),
    onChangeNotes: (event) => setNotes(event.target.value),
    onClickOrder: (order) => () =>
      runAction(order.id, 'buyer_cancel_order', { order_id: order.id }, 'Buyurtma bekor qilindi.'),
    onClickSetCategoryId3: (business) => () => setCategoryId(business.id),
    onClickAction: (action, order) => () =>
      runAction(
        order.id,
        'seller_order_status',
        {
          order_id: order.id,
          status: action.status,
        },
        `Buyurtma holati: ${statusLabels[action.status]}.`,
      ),
  };
}
