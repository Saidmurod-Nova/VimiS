import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useAuth } from '@/lib/providers/AuthContext';
import { accountApi } from '@/lib/api/accountApi';
import { useParams } from 'next/navigation';
import { Navigation2, Check, Clock, ChefHat, CheckCircle2 } from 'lucide-react';
import { updateOrderStatusSupabase } from '@/lib/supabase/supabaseOrders';
import { coordinatesNavigationUrl } from '@/lib/geo/maps';
import { useToast } from '@/components/ui/use-toast';

export function useOrderDetailModel() {
  const { id, businessId } = useParams<Record<string, string>>();
  const { toast } = useToast();
  const { user } = useAuth();
  const query = accountApi.useSellerOrderQuery({ userId: user?.id, id, businessId }, { skip: !user });
  const result = query.currentData;
  const data =
    result?.order?.business_id === businessId
      ? { ...result, branch: result.branch?.business_id === businessId ? result.branch : null }
      : null;
  const error = query.isError || (result && !data);
  const fetchOrder = query.refetch;
  const loading = query.isLoading;
  const [{ acting, reason }, updateView] = useDraft(
    {
      acting: false,
      reason: '',
    },
    'OrderDetail',
  );
  const [{ cancelOpen }, { cancelOpen: setCancelOpen }] = useScreenFields('OrderDetail', {
    cancelOpen: false,
  });

  const act = async (action) => {
    updateView({ acting: true });
    try {
      const statuses = { accept: 'accepted', prepare: 'preparing', complete: 'completed', cancel: 'cancelled' };
      await updateOrderStatusSupabase({
        orderId: id,
        status: statuses[action],
        cancellationReason: action === 'cancel' ? reason : '',
      });
      toast({ title: 'Buyurtma yangilandi' });
      setCancelOpen(false);
      updateView({ reason: '' });
      await fetchOrder();
    } catch (e) {
      toast({ title: e?.response?.data?.error || 'Yangilanmadi', variant: 'destructive' });
    } finally {
      updateView({ acting: false });
    }
  };

  const ordersPath = `/business/${businessId}/orders`;
  if (error) return { variant: 0 as const, fetchOrder, ordersPath };
  if (loading && !data) return { variant: 1 as const, ordersPath };
  if (!data?.order) return { variant: 2 as const, ordersPath };

  const { order, items, branch, courier } = data;
  const status = order.status;
  const deliveryDirectionsUrl = coordinatesNavigationUrl(
    {
      latitude: order.delivery_latitude,
      longitude: order.delivery_longitude,
    },
    branch || {},
  );

  const steps = [
    { key: 'pending', label: 'Yaratildi', icon: Clock, at: order.created_date },
    { key: 'accepted', label: 'Qabul qilindi', icon: Check, at: order.accepted_at },
    { key: 'preparing', label: 'Tayyorlanmoqda', icon: ChefHat, at: order.preparing_at },
    { key: 'delivering', label: 'Yetkazilmoqda', icon: Navigation2, at: order.delivering_at },
    { key: 'completed', label: 'Yakunlandi', icon: CheckCircle2, at: order.completed_at },
  ];
  const stepIndex = steps.findIndex((s) => s.key === status);
  const cancelled = status === 'cancelled';

  return {
    variant: 3 as const,
    acting,
    reason,
    cancelOpen,
    ordersPath,
    order,
    items,
    courier,
    status,
    deliveryDirectionsUrl,
    steps,
    stepIndex,
    cancelled,
    onClickPrimaryButton: () => act('accept'),
    onClickSetCancelOpen: () => setCancelOpen((v) => !v),
    onClickPrimaryButton2: () => act('prepare'),
    onChangeReason: (e) => updateView({ reason: e.target.value }),
    onClickReason: () => {
      setCancelOpen(false);
      updateView({ reason: '' });
    },
    onClickPrimaryButton3: () => act('cancel'),
  };
}
