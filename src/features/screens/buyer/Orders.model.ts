import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useAuth } from '@/lib/providers/AuthContext';
import { accountApi } from '@/lib/api/accountApi';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';

export const fmtMoney = (value = 0) =>
  new Intl.NumberFormat('en-US').format(Math.round(Number(value) || 0)).replace(/,/g, ' ') + " so'm";

export function useOrdersModel() {
  const router = useRouter();
  const { user } = useAuth();
  const query = accountApi.useBuyerOrdersQuery(user?.id || '', { skip: !user });
  const orders = query.currentData || [];
  const loading = query.isLoading;
  const error = query.isError && 'Buyurtmalar yuklanmadi.';
  const load = query.refetch;
  const [{ status, search, dateRange, sort }, updateView] = useDraft(
    {
      status: '',
      search: '',
      dateRange: 'all',
      sort: 'newest',
    },
    'Orders',
  );
  const [{ filterOpen }, { filterOpen: setFilterOpen }] = useScreenFields('Orders', {
    filterOpen: false,
  });

  const statusCounts = useMemo(
    () =>
      orders.reduce<Record<string, number>>(
        (counts, order) => {
          counts[order.status] = (counts[order.status] || 0) + 1;
          if (order.archived_at) counts.archived = (counts.archived || 0) + 1;
          return counts;
        },
        /** @type {Record<string, number>} */ {},
      ),
    [orders],
  );

  const visibleOrders = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    const cutoff = dateRange === 'all' ? null : moment().subtract(Number(dateRange), 'days');
    const list = orders.filter((order) => {
      if (status === 'archived') {
        if (order.archived_at == null) return false;
      } else if (!status) {
        if (order.archived_at != null) return false;
      } else if (order.status !== status) return false;
      if (cutoff && moment(order.created_at).isBefore(cutoff)) return false;
      if (!term) return true;
      return [
        order.order_number,
        order.business_name,
        order.branch_name,
        order.delivery_address,
        order.payment_method,
      ].some((value) =>
        String(value || '')
          .toLocaleLowerCase()
          .includes(term),
      );
    });

    return list.sort((a, b) => {
      if (sort === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sort === 'highest') return Number(b.total || 0) - Number(a.total || 0);
      if (sort === 'lowest') return Number(a.total || 0) - Number(b.total || 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [orders, status, search, dateRange, sort]);

  return {
    orders,
    loading,
    error,
    load,
    status,
    search,
    dateRange,
    sort,
    filterOpen,
    setFilterOpen,
    statusCounts,
    visibleOrders,
    onClickSetFilterOpen: () => setFilterOpen(true),
    onClickPrimaryButton: () => router.push('/'),
    onClickStatus: (filter) => () => updateView({ status: filter.key }),
    onChangeSearch: (event) => updateView({ search: event.target.value }),
    onClickDateRange: (filter) => () => updateView({ dateRange: filter.key }),
    onChangeSort: (event) => updateView({ sort: event.target.value }),
  };
}
