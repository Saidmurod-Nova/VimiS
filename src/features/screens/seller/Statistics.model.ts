import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect, useCallback, useRef } from 'react';
import { getSellerStatistics } from '@/lib/supabase/supabaseStatistics';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useStatisticsModel() {
  const revision = useTableRevision('Orders', 'branch_inventory', 'products');
  const { selectedBusiness, selectedBranchId: branchId } = useBusiness();
  const businessId = selectedBusiness?.id;

  const [{ range, from, to, loading, error }, updateView] = useDraft(
    {
      range: '30d',
      from: null as string | null,
      to: null as string | null,
      loading: false,
      error: null as string | null,
    },
    'Statistics',
  );
  const [{ data }, { data: setData }] = useScreenFields('Statistics', {
    data: null,
  });
  const requestId = useRef(0);

  const fetchStats = useCallback(async () => {
    const currentRequest = ++requestId.current;
    if (!businessId) {
      setData(null);
      updateView({ loading: false });
      return;
    }
    updateView({ loading: true, error: null });
    setData(null);
    try {
      const result = await getSellerStatistics({ businessId, branchId, range, from, to });
      if (currentRequest === requestId.current) setData(result);
    } catch (e) {
      if (currentRequest === requestId.current) {
        updateView({ error: e?.message || 'Ma’lumotlarni yuklashda xatolik yuz berdi.' });
        setData(null);
      }
    } finally {
      if (currentRequest === requestId.current) updateView({ loading: false });
    }
  }, [businessId, branchId, range, from, to]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, revision]);

  if (!businessId) {
    return { variant: 0 as const };
  }

  const c = data?.core || {
    completedRevenue: 0,
    orderCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    avgOrderValue: 0,
    productsSold: 0,
  };
  const onRangeChange = (r) => {
    updateView({ range: r.range, from: r.from || null, to: r.to || null });
  };
  const showComparison = data?.branchComparison && data.branchComparison.length > 0;

  return {
    variant: 1 as const,
    businessId,
    range,
    from,
    to,
    loading,
    error,
    data,
    fetchStats,
    c,
    onRangeChange,
    showComparison,
  };
}
