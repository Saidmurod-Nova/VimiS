import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/supabase';
import { listBusinessInventory, listProducts } from '@/lib/supabase/supabaseCatalog';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useHomeModel() {
  const revision = useTableRevision('products', 'branches', 'branch_inventory', 'Orders');
  const { businesses, refresh, loading: bizLoading, selectedBusiness, selectedBranchId: branchId } = useBusiness();
  const router = useRouter();

  const [{ range, from, to, loading, error }, updateView] = useDraft(
    {
      range: 'today',
      from: null as string | null,
      to: null as string | null,
      loading: false,
      error: null as string | null,
    },
    'Home',
  );
  const [{ data }, { data: setData }] = useScreenFields('Home', {
    data: null,
  });
  const requestId = useRef(0);

  const businessId = selectedBusiness?.id;
  const resolvedBranchId = branchId === 'all' ? null : branchId;

  const fetchDashboard = useCallback(async () => {
    const currentRequest = ++requestId.current;
    if (!businessId) {
      setData(null);
      updateView({ loading: false });
      return;
    }
    updateView({ loading: true, error: null });
    setData(null);
    try {
      let branches;
      let orders;
      let products;
      let inventoryRows;
      if (!supabase) throw new Error('Supabase client is not configured');
      const [branchesResult, ordersResult, productRecords, inventoryRecords] = await Promise.all([
        supabase.from('branches').select('id,business_id,name').eq('business_id', businessId),
        supabase
          .from('orders')
          .select(
            'id,business_id,branch_id,status,created_at,total,order_number,buyer_name_snapshot,branch_name,item_count',
          )
          .eq('business_id', businessId)
          .order('created_at', { ascending: false }),
        listProducts({ businessId, includeInactive: true, limit: 200 }),
        listBusinessInventory(businessId),
      ]);
      if (branchesResult.error) throw branchesResult.error;
      if (ordersResult.error) throw ordersResult.error;
      branches = branchesResult.data || [];
      orders = ordersResult.data || [];
      products = productRecords || [];
      inventoryRows = inventoryRecords || [];

      orders = (orders || []).filter((order) => !resolvedBranchId || order.branch_id === resolvedBranchId);
      const now = new Date();
      const start = from ? new Date(`${from}T00:00:00`) : new Date(now);
      if (!from) {
        if (range === 'today') start.setHours(0, 0, 0, 0);
        else if (range === '7d' || range === 'week' || range === 'this_week') start.setDate(start.getDate() - 6);
        else if (range === '30d' || range === 'month' || range === 'this_month')
          start.setDate(start.getDate() - 29);
        else if (range === 'all') start.setTime(0);
      }
      const end = to ? new Date(`${to}T23:59:59.999`) : now;
      if (to) end.setHours(23, 59, 59, 999);
      const periodOrders = orders.filter((order) => {
        const createdAt = new Date(order.created_at);
        return !Number.isNaN(createdAt.getTime()) && createdAt >= start && createdAt <= end;
      });
      const statusOf = (order) => String(order.status || '').toLowerCase();
      const countStatus = (statuses) => orders.filter((order) => statuses.includes(statusOf(order))).length;
      const completedStatuses = ['completed', 'complete', 'delivered'];
      const totalSales = periodOrders.reduce((sum, order) => {
        if (!completedStatuses.includes(statusOf(order))) return sum;
        return sum + Number(order.total ?? 0);
      }, 0);
      const configuredThreshold = Number(selectedBusiness.low_stock_threshold ?? 5);
      const threshold = Number.isFinite(configuredThreshold) ? configuredThreshold : 5;
      const branchNames = new Map((branches || []).map((branch) => [branch.id, branch.name]));
      const productsById = new Map<string, { name: string; image_url: string }>(
        (products || []).map((product) => [product.id, product]),
      );
      const scopedInventory = (inventoryRows || []).filter(
        (row) => !resolvedBranchId || row.branch_id === resolvedBranchId,
      );
      const alerts = scopedInventory
        .filter((row) => Number(row.stock || 0) <= threshold)
        .map((row) => {
          const product = productsById.get(row.product_id);
          return {
            product_id: row.product_id,
            branch_id: row.branch_id,
            name: product?.name || 'Noma’lum mahsulot',
            image_url: product?.image_url || null,
            branch_name: branchNames.get(row.branch_id) || '',
            stock: Number(row.stock || 0),
          };
        })
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 10);
      if (currentRequest !== requestId.current) return;
      setData({
        branches: branches || [],
        products: products || [],
        metrics: {
          totalSales,
          totalOrders: periodOrders.length,
          pending: countStatus(['pending']),
          preparing: countStatus(['preparing', 'processing']),
          completed: countStatus(completedStatuses),
          cancelled: countStatus(['cancelled', 'canceled']),
          productCount: (products || []).length,
          activeProductCount: (products || []).filter((product) => product.is_active).length,
        },
        recentOrders: orders.filter((order) => order.status !== 'completed').slice(0, 5),
        inventory: {
          threshold,
          trackedCount: scopedInventory.length,
          outOfStock: scopedInventory.filter((row) => Number(row.stock || 0) <= 0).length,
          lowStock: scopedInventory.filter((row) => Number(row.stock || 0) > 0 && Number(row.stock) <= threshold)
            .length,
          totalAvailable: scopedInventory.filter((row) => Number(row.stock || 0) > 0 && row.is_available !== false)
            .length,
          items: alerts,
        },
        range: {
          label:
            {
              today: 'Bugun',
              '7d': '7 kun',
              '30d': '30 kun',
              all: 'Barcha davr',
              custom: 'Tanlangan davr',
            }[range] || range,
        },
      });
    } catch (e) {
      if (currentRequest === requestId.current) {
        updateView({ error: e?.message || 'Ma’lumotlarni yuklashda xatolik yuz berdi.' });
        setData(null);
      }
    } finally {
      if (currentRequest === requestId.current) updateView({ loading: false });
    }
  }, [businessId, selectedBusiness?.low_stock_threshold, resolvedBranchId, range, from, to]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard, revision]);

  if (bizLoading) return { variant: 0 as const };

  if (!businesses || businesses.length === 0) {
    return { variant: 1 as const };
  }

  if (!selectedBusiness) {
    return { variant: 2 as const };
  }

  const hasNoBranches = data && data.branches && data.branches.length === 0;
  const m = data?.metrics || {
    totalSales: 0,
    totalOrders: 0,
    pending: 0,
    preparing: 0,
    completed: 0,
    cancelled: 0,
    productCount: 0,
    activeProductCount: 0,
  };
  const businessPath = `/business/${selectedBusiness.id}`;

  const onRangeChange = (r) => {
    updateView({ range: r.range, from: r.from || null, to: r.to || null });
  };

  return {
    variant: 3 as const,
    refresh,
    selectedBusiness,
    branchId,
    range,
    from,
    to,
    loading,
    error,
    data,
    businessId,
    fetchDashboard,
    hasNoBranches,
    m,
    onRangeChange,
    onClickSecondaryButton: () => router.push(`${businessPath}/analytics`),
    onClickSecondaryButton2: () => router.push(`${businessPath}/branches/new`),
    onClickButton: () => router.push(`${businessPath}/orders?status=pending`),
    onClickQuickAction: () => router.push(`${businessPath}/products/new`),
    onClickQuickAction2: () => router.push(`${businessPath}/orders`),
    onClickQuickAction3: () => router.push(`${businessPath}/settings`),
  };
}
