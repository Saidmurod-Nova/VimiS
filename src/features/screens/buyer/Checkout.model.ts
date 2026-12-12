import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useBusinessHours } from '@/lib/hooks/useBusinessHours';
import { useCallback, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/lib/providers/CartContext';
import { checkoutSupabase, checkoutWithLocationSupabase } from '@/lib/supabase/supabaseOrders';
import { accountApi } from '@/lib/api/accountApi';
import { useAuth } from '@/lib/providers/AuthContext';
import { hasValidCoordinates } from '@/lib/geo/maps';
import { detectNearestLocation, getCurrentPosition } from '@/lib/geo/location';
import { useToast } from '@/components/ui/use-toast';

export const CURRENT_LOCATION_ID = '__current_location__';

export function useCheckoutModel() {
  const router = useRouter();
  const queryParams = useSearchParams();
  const { toast } = useToast();
  const { cart, items, business, branch, subtotal, totalItems, loading, refresh } = useCart();
  const { user } = useAuth();
  const addressQuery = accountApi.useAddressesQuery(user?.id || '', { skip: !user });
  const addresses = addressQuery.currentData || [];
  const addrLoading = addressQuery.isLoading;
  const addrError = addressQuery.isError && 'Manzillar yuklanmadi.';
  const loadAddresses = addressQuery.refetch;
  const [
    { chosenAddressId, detectedAddress },
    { chosenAddressId: setSelectedAddr, detectedAddress: setDetectedAddress },
  ] = useScreenFields('Checkout', {
    chosenAddressId: queryParams.get('selectedAddressId') || CURRENT_LOCATION_ID,
    detectedAddress: null,
  });
  const [{ detectingLocation, locationError, notes, submitting }, updateView] = useDraft(
    {
      detectingLocation: true,
      locationError: '',
      notes: '',
      submitting: false,
    },
    'Checkout',
  );
  const autoDetectionStarted = useRef(false);
  const selectedAddress =
    addresses.find((address) => address.id === chosenAddressId) ||
    (chosenAddressId === CURRENT_LOCATION_ID ? detectedAddress : null) ||
    (chosenAddressId === null ? addresses.find((address) => address.is_default) || addresses[0] : null);
  const { closed } = useBusinessHours(business);

  const detectLocation = useCallback(async (selectWhenReady = false) => {
    updateView({ detectingLocation: true });
    updateView({ locationError: '' });
    try {
      const coords = await getCurrentPosition();
      let area = null;
      try {
        area = await detectNearestLocation(coords);
      } catch (error) {
        console.warn('Manzil tafsilotlarini aniqlab bo‘lmadi.', error);
      }
      const address =
        [
          ...new Set(
            [
              area?.address,
              area?.street,
              area?.mahalla,
              area?.district,
              area?.city,
              area?.region,
              area?.country,
            ].filter(Boolean),
          ),
        ].join(', ') || `GPS: ${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`;
      setDetectedAddress({
        id: CURRENT_LOCATION_ID,
        title: 'Joriy joylashuv',
        address,
        latitude: coords.lat,
        longitude: coords.lng,
        is_default: false,
        isTemporary: true,
      });
      if (selectWhenReady) setSelectedAddr(CURRENT_LOCATION_ID);
    } catch (error) {
      updateView({ locationError: error?.message || 'Joriy joylashuvni aniqlab bo‘lmadi.' });
      setDetectedAddress(null);
      setSelectedAddr((current) => (current === CURRENT_LOCATION_ID ? null : current));
    } finally {
      updateView({ detectingLocation: false });
    }
  }, []);

  useEffect(() => {
    if (autoDetectionStarted.current) return;
    autoDetectionStarted.current = true;
    void detectLocation();
  }, [detectLocation]);

  const addAddress = () => router.push('/addresses/new?returnTo=/checkout');

  const selectCurrentLocation = () => {
    setSelectedAddr(CURRENT_LOCATION_ID);
    if (queryParams.has('selectedAddressId')) router.replace('/checkout');
  };

  const placeOrder = async () => {
    if (!cart) {
      toast({ title: "Savat bo'sh", variant: 'destructive' });
      return;
    }
    if (!selectedAddress) {
      toast({ title: 'Manzilni tanlang', variant: 'destructive' });
      return;
    }
    if (!hasValidCoordinates(selectedAddress)) {
      toast({
        title: 'Yo‘nalish uchun manzil koordinatasini belgilang',
        variant: 'destructive',
      });
      if (selectedAddress.isTemporary) {
        void detectLocation(true);
      } else {
        router.push(`/addresses/${selectedAddress.id}/edit?returnTo=/checkout`);
      }
      return;
    }
    if (submitting) return;
    updateView({ submitting: true });
    try {
      const order = selectedAddress.isTemporary
        ? await checkoutWithLocationSupabase({
            cartId: cart.id,
            address: selectedAddress.address,
            latitude: Number(selectedAddress.latitude),
            longitude: Number(selectedAddress.longitude),
            notes,
          })
        : await checkoutSupabase({
            cartId: cart.id,
            addressId: selectedAddress.id,
            paymentMethod: 'cash_on_delivery',
            notes,
          });
      await refresh();
      toast({
        title: 'Buyurtma yaratildi',
        description: order ? `${order.order_number} · ${order.business_name || business?.name || ''}` : '',
      });
      router.push('/orders');
    } catch (e) {
      toast({
        title: e?.message || e?.response?.data?.error || 'Buyurtma yaratilmadi',
        variant: 'destructive',
      });
    } finally {
      updateView({ submitting: false });
    }
  };

  if (loading) return { variant: 0 as const };
  if (!cart || items.length === 0) {
    return { variant: 1 as const, onClickSearch: () => router.push('/search') };
  }

  const anyUnavailable = items.some((i) => !i.available);

  return {
    variant: 2 as const,
    items,
    business,
    branch,
    subtotal,
    totalItems,
    addresses,
    addrLoading,
    addrError,
    loadAddresses,
    chosenAddressId,
    detectedAddress,
    detectingLocation,
    locationError,
    notes,
    submitting,
    selectedAddress,
    closed,
    addAddress,
    selectCurrentLocation,
    placeOrder,
    anyUnavailable,
    onClickGhostButton: () => void detectLocation(true),
    onClickSetSelectedAddr: (a) => () => setSelectedAddr(a.id),
    onClickAddresses: () => router.push('/addresses'),
    onClickAddresses2: () => router.push(`/addresses/${selectedAddress.id}/edit?returnTo=/checkout`),
    onChangeNotes: (e) => updateView({ notes: e.target.value }),
  };
}
