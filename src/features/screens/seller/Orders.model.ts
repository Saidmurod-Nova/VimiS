import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useAuth } from '@/lib/providers/AuthContext';
import { accountApi } from '@/lib/api/accountApi';
import { useQueryParams } from '@/hooks/use-query-params';
import { useRouter } from 'next/navigation';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useOrdersModel() {
  const { selectedBusiness, selectedBranchId: branchId } = useBusiness();
  const router = useRouter();
  const [searchParams, setSearchParams] = useQueryParams();
  const status = searchParams.get('status') || 'active';
  const businessId = selectedBusiness?.id;
  const [{ search, sortOrder }, updateView] = useDraft(
    {
      search: '',
      sortOrder: 'newest',
    },
    'Orders',
  );
  const [{ filterOpen }, { filterOpen: setFilterOpen }] = useScreenFields('Orders', {
    filterOpen: false,
  });
  const businessPath = businessId ? `/business/${businessId}` : '/business';

  const { user } = useAuth();
  const query = accountApi.useBusinessOrdersQuery(
    { userId: user?.id, businessId, branchId },
    { skip: !user || !businessId },
  );
  const loading = query.isLoading;
  const error = query.isError;
  const fetchOrders = query.refetch;

  const setStatus = (s = 'active') => {
    if (s !== 'active') setSearchParams({ status: s });
    else setSearchParams({});
  };

  const orders = query.currentData || [];
  const normalizedQuery = search.trim().toLocaleLowerCase();
  const matchingOrders = orders
    .filter((order) => {
      const matchesStatus =
        status === 'active'
          ? ['pending', 'accepted', 'preparing', 'delivering'].includes(order.status)
          : status === 'archived'
            ? order.archived_at != null
            : order.status === status;
      const matchesQuery =
        !normalizedQuery ||
        [order.order_number, order.buyer_name_snapshot, order.branch_name]
          .filter(Boolean)
          .some((value) => String(value).toLocaleLowerCase().includes(normalizedQuery));
      return matchesStatus && matchesQuery;
    })
    .sort((a, b) => {
      if (sortOrder === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortOrder === 'amount-high') return Number(b.total || 0) - Number(a.total || 0);
      if (sortOrder === 'amount-low') return Number(a.total || 0) - Number(b.total || 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  return {
    status,
    businessId,
    search,
    sortOrder,
    filterOpen,
    setFilterOpen,
    query,
    loading,
    error,
    fetchOrders,
    orders,
    matchingOrders,
    onClickSetFilterOpen: () => setFilterOpen(true),
    onClickSetStatus: (f) => () => setStatus(f.key),
    onChangeSearch: (event) => updateView({ search: event.target.value }),
    onChangeSortOrder: (event) => updateView({ sortOrder: event.target.value }),
    onClickO: (o) => () => router.push(`${businessPath}/orders/${o.id}`),
  };
}
