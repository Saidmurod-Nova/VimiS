import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect, useMemo, useRef } from 'react';
import { useBusiness } from '@/lib/providers/BusinessContext';
import { requireSupabase } from '@/lib/supabase/supabase';

export function getCustomerKey(order) {
  if (order.user_id) return `user:${order.user_id}`;
  if (order.buyer_phone_snapshot) return `phone:${order.buyer_phone_snapshot}`;
  return `name:${order.buyer_name_snapshot || 'Noma’lum mijoz'}`;
}

export function useCustomersModel() {
  const revision = useTableRevision('Orders');
  const { selectedBusiness } = useBusiness();
  const [{ orders }, { orders: setOrders }] = useScreenFields('Customers', {
    orders: [],
  });
  const [{ loading, error, search }, updateView] = useDraft(
    {
      loading: true,
      error: '',
      search: '',
    },
    'Customers',
  );
  const requestId = useRef(0);
  const businessId = selectedBusiness?.id;

  const loadCustomers = async () => {
    const currentRequest = ++requestId.current;
    if (!businessId) {
      setOrders([]);
      updateView({ loading: false });
      return;
    }
    updateView({ loading: true });
    updateView({ error: '' });
    setOrders([]);
    try {
      let records;
      const { data, error: queryError } = await requireSupabase()
        .from('orders')
        .select('id, user_id, buyer_name_snapshot, buyer_phone_snapshot, order_number, created_at')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false });
      if (queryError) throw queryError;
      records = data || [];
      if (currentRequest === requestId.current) setOrders(records || []);
    } catch (loadError) {
      if (currentRequest !== requestId.current) return;
      console.error('Mijozlar ro‘yxatini yuklab bo‘lmadi.', loadError);
      updateView({ error: loadError?.message || 'Mijozlar ro‘yxatini yuklab bo‘lmadi.' });
      setOrders([]);
    } finally {
      if (currentRequest === requestId.current) updateView({ loading: false });
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [businessId, revision]);

  const customers = useMemo(() => {
    const grouped = new Map();
    for (const order of orders) {
      const key = getCustomerKey(order);
      const existing = grouped.get(key);
      if (existing) {
        existing.orderCount += 1;
        continue;
      }
      grouped.set(key, {
        key,
        name: order.buyer_name_snapshot || 'Noma’lum mijoz',
        phone: order.buyer_phone_snapshot || '',
        orderCount: 1,
        lastOrderAt: order.created_at || order.created_date,
      });
    }
    return [...grouped.values()];
  }, [orders]);

  const filteredCustomers = customers.filter((customer) => {
    const query = search.trim().toLocaleLowerCase();
    return !query || `${customer.name} ${customer.phone}`.toLocaleLowerCase().includes(query);
  });

  return {
    loading,
    error,
    search,
    loadCustomers,
    customers,
    filteredCustomers,
    onChangeSearch: (event) => updateView({ search: event.target.value }),
  };
}
