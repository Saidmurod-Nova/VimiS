import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useAuth } from '@/lib/providers/AuthContext';
import { accountApi } from '@/lib/api/accountApi';
import { useRouter, useParams } from 'next/navigation';
import { CheckCircle2, Clock, ExternalLink, Package } from 'lucide-react';
import { updateOrderDeliveryAddressSupabase, updateOrderStatusSupabase } from '@/lib/supabase/supabaseOrders';
import { useToast } from '@/components/ui/use-toast';
import { coordinatesNavigationUrl } from '@/lib/geo/maps';

export const STEPS = [
  { key: 'pending', label: 'Buyurtma yaratildi', icon: Clock },
  { key: 'accepted', label: "Do'kon qabul qildi", icon: CheckCircle2 },
  { key: 'preparing', label: 'Tayyorlanmoqda', icon: Package },
  { key: 'delivering', label: 'Yetkazilmoqda', icon: ExternalLink },
  { key: 'completed', label: 'Yakunlandi', icon: CheckCircle2 },
];

export function useBuyerOrderDetailModel() {
  const { id } = useParams<Record<string, string>>();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const query = accountApi.useBuyerOrderQuery({ userId: user?.id, id }, { skip: !user });
  const data = query.currentData;
  const error = query.isError && 'Buyurtma yuklanmadi.';
  const load = query.refetch;
  const loading = query.isLoading;
  const [{ locationOpen }, { locationOpen: setLocationOpen }] = useScreenFields('BuyerOrderDetail', {
    locationOpen: false,
  });
  const [{ selectedAddressId, savingAddress, acting, confirmCancel }, updateView] = useDraft(
    {
      selectedAddressId: '',
      savingAddress: false,
      acting: false,
      confirmCancel: false,
    },
    'OrderDetail',
  );
  const addressesQuery = accountApi.useAddressesQuery(user?.id || '', {
    skip: !user?.id || !locationOpen,
  });

  const cancelOrder = async () => {
    if (!data?.order || acting) return;
    updateView({ acting: true });
    try {
      await updateOrderStatusSupabase({ orderId: id, status: 'cancelled' });
      toast({ title: 'Buyurtma bekor qilindi' });
      updateView({ confirmCancel: false });
      await load();
    } catch (e) {
      toast({ title: e?.response?.data?.error || "Buyurtmani bekor qilib bo'lmadi", variant: 'destructive' });
    } finally {
      updateView({ acting: false });
    }
  };

  if (loading && !data) return { variant: 0 as const };
  if (error) return { variant: 1 as const, error, load };
  if (!data?.order) return { variant: 2 as const, onClickOrders: () => router.push('/orders') };

  const { order, items = [] } = data;
  const statusIndex = STEPS.findIndex((step) => step.key === order.status);
  const cancelled = order.status === 'cancelled';
  const canCancel = order.status === 'pending' || order.status === 'accepted';
  const canChangeDeliveryAddress = ['pending', 'accepted', 'preparing'].includes(order.status);
  const deliveryMapUrl = coordinatesNavigationUrl({
    latitude: order.delivery_latitude,
    longitude: order.delivery_longitude,
  });
  const addresses = addressesQuery.currentData || [];
  const selectedAddress = addresses.find((address) => String(address.id) === selectedAddressId);
  const sameAddress =
    selectedAddress &&
    selectedAddress.address === order.delivery_address &&
    String(selectedAddress.latitude ?? '') === String(order.delivery_latitude ?? '') &&
    String(selectedAddress.longitude ?? '') === String(order.delivery_longitude ?? '');

  const changeDeliveryAddress = async () => {
    if (!selectedAddress || sameAddress || savingAddress) return;
    updateView({ savingAddress: true });
    try {
      await updateOrderDeliveryAddressSupabase({ orderId: id, addressId: selectedAddress.id });
      toast({ title: 'Yetkazib berish manzili yangilandi' });
      setLocationOpen(false);
      await load();
    } catch (e) {
      toast({ title: e?.message || 'Manzilni o‘zgartirib bo‘lmadi', variant: 'destructive' });
    } finally {
      updateView({ savingAddress: false });
    }
  };

  return {
    variant: 3 as const,
    id,
    error,
    locationOpen,
    setLocationOpen,
    selectedAddressId,
    savingAddress,
    acting,
    confirmCancel,
    addressesQuery,
    cancelOrder,
    order,
    items,
    statusIndex,
    cancelled,
    canCancel,
    canChangeDeliveryAddress,
    deliveryMapUrl,
    addresses,
    selectedAddress,
    sameAddress,
    changeDeliveryAddress,
    onClickSelectedAddressId: () => {
      updateView({ selectedAddressId: '' });
      setLocationOpen(true);
    },
    onClickConfirmCancel: () => updateView({ confirmCancel: false }),
    onClickConfirmCancel2: () => updateView({ confirmCancel: true }),
    onClickAddressesQuery: () => addressesQuery.refetch(),
    onClickAddresses: () => router.push('/addresses/new'),
    onClickSelectedAddressId2: (address) => () => updateView({ selectedAddressId: String(address.id) }),
  };
}
