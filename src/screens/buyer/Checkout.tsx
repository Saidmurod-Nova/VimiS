import {useBusinessHours} from "@/lib/useBusinessHours";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  MapPin,
  Plus,
  Loader2,
  CheckCircle2,
  ShoppingBag,
  ChevronRight,
} from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import Price from '@/components/vimi/Price';
import { PrimaryButton, GhostButton } from '@/components/vimi/VimiButton';
import { Image } from '@/components/ui/image';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/lib/CartContext';
import { checkoutSupabase, checkoutWithLocationSupabase } from '@/lib/supabaseOrders';
import { accountApi } from '@/lib/accountApi';
import { useAuth } from '@/lib/AuthContext';
import { hasValidCoordinates } from '@/lib/maps';
import { detectNearestLocation, getCurrentPosition } from '@/lib/location';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

const CURRENT_LOCATION_ID = '__current_location__';

export default function Checkout() {
  const router = useRouter();
  const queryParams = useSearchParams();
  const { toast } = useToast();
  const {
    cart,
    items,
    business,
    branch,
    subtotal,
    totalItems,
    loading,
    refresh,
  } = useCart();
  const { user } = useAuth();
  const addressQuery = accountApi.useAddressesQuery(user?.id || '', { skip: !user });
  const addresses = addressQuery.currentData || [];
  const addrLoading = addressQuery.isLoading;
  const addrError = addressQuery.isError && 'Manzillar yuklanmadi.';
  const loadAddresses = addressQuery.refetch;
  const [chosenAddressId, setSelectedAddr] = useState(
    () => queryParams.get('selectedAddressId') || CURRENT_LOCATION_ID,
  );
  const [detectedAddress, setDetectedAddress] = useState(null);
  const [detectingLocation, setDetectingLocation] = useState(true);
  const [locationError, setLocationError] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const autoDetectionStarted = useRef(false);
  const selectedAddress =
    addresses.find((address) => address.id === chosenAddressId) ||
    (chosenAddressId === CURRENT_LOCATION_ID ? detectedAddress : null) ||
    (chosenAddressId === null
      ? addresses.find((address) => address.is_default) || addresses[0]
      : null);
  const {closed} = useBusinessHours(business);

  const detectLocation = useCallback(async (selectWhenReady = false) => {
    setDetectingLocation(true);
    setLocationError('');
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
        ].join(', ') ||
        `GPS: ${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`;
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
      setLocationError(error?.message || 'Joriy joylashuvni aniqlab bo‘lmadi.');
      setDetectedAddress(null);
      setSelectedAddr((current) =>
        current === CURRENT_LOCATION_ID ? null : current,
      );
    } finally {
      setDetectingLocation(false);
    }
  }, []);

  useEffect(() => {
    if (autoDetectionStarted.current) return;
    autoDetectionStarted.current = true;
    void detectLocation();
  }, [detectLocation]);

  const addAddress = () =>
    router.push('/addresses/new?returnTo=/checkout');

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
    setSubmitting(true);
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
        description: order
          ? `${order.order_number} · ${order.business_name || business?.name || ''}`
          : '',
      });
      router.push('/orders');
    } catch (e) {
      toast({
        title: e?.message || e?.response?.data?.error || 'Buyurtma yaratilmadi',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="space-y-4">
        <PageHeader title="Checkout" backTo="/cart" />
        <LoadingState />
      </div>
    );
  if (!cart || items.length === 0) {
    return (
      <div className="space-y-4">
        <PageHeader title="Checkout" backTo="/cart" />
        <EmptyState
          icon={ShoppingBag}
          title="Savat bo'sh"
          description="Avval mahsulot qo'shing."
          action={
            <PrimaryButton onClick={() => router.push('/search')} className="h-10">
              Do'kon qidirish
            </PrimaryButton>
          }
        />
      </div>
    );
  }

  const anyUnavailable = items.some((i) => !i.available);

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader title="Checkout" backTo="/cart" />

      <div className="rounded-2xl border border-border bg-card p-3">
        <p className="text-xs text-muted-foreground">Do'kon</p>
        <p className="text-sm font-medium">{business?.name || '—'}</p>
        <p className="text-xs text-muted-foreground">
          <MapPin className="inline h-3 w-3 mr-0.5" />
          {branch?.name}
          {branch?.city ? ' · ' + branch.city : ''}
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold">Mahsulotlar ({totalItems})</h2>
        {items.map((it) => (
          <div
            key={it.cart_item_id}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"
          >
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary">
              {it.image_url ? (
                <Image
                  src={it.image_url}
                  alt={it.name}
                  fittingType="fill"
                  className="h-full w-full"
                />
              ) : (
                <ShoppingBag className="h-5 w-5 text-muted-foreground/40" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                {it.name}
              </span>
              <span className="block text-xs text-muted-foreground">
                {it.quantity} ×{' '}
                <Price
                  value={it.unit_price}
                  size="sm"
                  className="inline-flex"
                />
              </span>
            </span>
            <Price value={it.subtotal} size="sm" />
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold">Yetkazib berish manzili</h2>
        {detectingLocation ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-2xl border border-border bg-card p-3 text-sm text-muted-foreground"
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            Joriy joylashuv aniqlanmoqda...
          </div>
        ) : detectedAddress ? (
          <button
            type="button"
            onClick={selectCurrentLocation}
            className={cn(
              'flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition',
              chosenAddressId === CURRENT_LOCATION_ID
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card',
            )}
          >
            <span
              className={cn(
                'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                chosenAddressId === CURRENT_LOCATION_ID
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border',
              )}
            >
              {chosenAddressId === CURRENT_LOCATION_ID && (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">
                Joriy joylashuv
                <span className="ml-2 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  Faqat shu buyurtma uchun
                </span>
              </span>
              <span className="block text-xs text-muted-foreground">
                {detectedAddress.address}
              </span>
              <span className="mt-1 block text-[11px] text-muted-foreground">
                Saqlangan manzillar ro‘yxatiga qo‘shilmaydi.
              </span>
            </span>
          </button>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-3">
            <p className="text-sm text-muted-foreground">
              {locationError || 'Joriy joylashuv aniqlanmadi.'}
            </p>
            <GhostButton
              type="button"
              onClick={() => void detectLocation(true)}
              className="mt-2 h-9 gap-1 px-2 text-xs"
            >
              <MapPin className="h-3.5 w-3.5" />
              Qayta aniqlash
            </GhostButton>
          </div>
        )}

        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Saqlangan manzillar</h3>
            <GhostButton
              type="button"
              onClick={addAddress}
              className="h-8 gap-1 px-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Manzil qo‘shish
            </GhostButton>
          </div>
          {addrLoading ? (
            <LoadingState />
          ) : addrError ? (
            <ErrorState title={addrError} onRetry={loadAddresses} />
          ) : addresses.length === 0 ? (
            <p className="rounded-xl bg-secondary/60 p-3 text-xs text-muted-foreground">
              Hozircha saqlangan manzillar yo‘q. Joriy joylashuvdan buyurtma
              berishingiz yoki manzilni qo‘lda qo‘shishingiz mumkin.
            </p>
          ) : (
            <div className="space-y-2">
              {addresses.map((a) => {
                const isSelected = selectedAddress?.id === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedAddr(a.id)}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition',
                      isSelected
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-card',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border',
                      )}
                    >
                      {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">
                        {a.title}
                        {a.is_default && (
                          <span className="ml-2 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                            Asosiy
                          </span>
                        )}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {a.address}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <GhostButton
            type="button"
            onClick={() => router.push('/addresses')}
            className="h-10 w-full gap-1 text-xs"
          >
            Manzillar ro‘yxatini boshqarish
          </GhostButton>
        </div>

        {selectedAddress && !hasValidCoordinates(selectedAddress) && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
            <p className="text-sm text-foreground">
              Yo‘nalish uchun manzil koordinatasini xaritada belgilang.
            </p>
            <GhostButton
              type="button"
              onClick={() =>
                router.push(`/addresses/${selectedAddress.id}/edit?returnTo=/checkout`)
              }
              className="mt-2 h-9 px-2 text-xs"
            >
              Xaritada nuqtani belgilash
            </GhostButton>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold">Izoh (ixtiyoriy)</h2>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Buyurtma uchun izoh..."
          className="min-h-[80px] rounded-xl bg-secondary/70"
        />
      </div>

      <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Mahsulotlar ({totalItems})
          </span>
          <Price value={subtotal} size="sm" />
        </div>
        <div className="flex items-center justify-between border-t border-border pt-3 text-base font-semibold">
          <span>Jami</span>
          <Price value={subtotal} size="md" />
        </div>
      </div>

      {anyUnavailable && (
        <p className="text-center text-xs text-destructive">
          Ba'zi mahsulotlar mavjud emas. Savatni tekshiring.
        </p>
      )}

      {closed && <p role="status">Hozir ish vaqtimiz emas. Har kuni {business.opens_at.slice(0,5)} dan {business.closes_at.slice(0,5)} gacha ishlaymiz (Toshkent vaqti).</p>}
      <PrimaryButton
        onClick={placeOrder}
        disabled={closed || submitting || !selectedAddress || anyUnavailable}
        className="h-12 w-full gap-2"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Buyurtma berilmoqda...
          </>
        ) : (
          <>
            Buyurtma berish <ChevronRight className="h-4 w-4" />
          </>
        )}
      </PrimaryButton>
    </div>
  );
}
