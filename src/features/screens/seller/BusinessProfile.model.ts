import { useBusiness } from '@/lib/providers/BusinessContext';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useCallback, useEffect, useRef } from 'react';
import { useQueryParams } from '@/hooks/use-query-params';
import { useRouter, useParams } from 'next/navigation';
import { requireSupabase } from '@/lib/supabase/supabase';

export function useBusinessProfileModel() {
  const { id, businessId } = useParams<Record<string, string>>();
  const targetBusinessId = businessId || id;
  const { selectedBusiness } = useBusiness();
  const [searchParams, setSearchParams] = useQueryParams();
  const router = useRouter();
  const [{ business, branches }, { business: setBusiness, branches: setBranches }] = useScreenFields(
    'BusinessProfile',
    {
      business: null,
      branches: [],
    },
  );
  const [{ loading, error }, updateView] = useDraft(
    {
      loading: true,
      error: '',
    },
    'BusinessProfile',
  );
  const requestId = useRef(0);

  const loadBusiness = useCallback(async () => {
    const currentRequest = ++requestId.current;
    updateView({ loading: true });
    updateView({ error: '' });
    setBusiness(null);
    setBranches([]);
    try {
      let businessRecord;
      let branchRecords;
      const client = requireSupabase();
      const { data: businessData, error: businessError } = await client
        .from('businesses')
        .select('*')
        .eq('id', targetBusinessId)
        .single();
      if (businessError) throw businessError;
      const { data: branchData, error: branchError } = await client
        .from('branches')
        .select('*')
        .eq('business_id', targetBusinessId);
      if (branchError) throw branchError;
      businessRecord = businessData;
      branchRecords = branchData || [];
      if (!businessRecord) throw new Error('Biznes topilmadi.');
      if (currentRequest !== requestId.current) return;
      setBusiness(businessRecord);
      setBranches(branchRecords || []);
    } catch (loadError) {
      if (currentRequest !== requestId.current) return;
      console.error('Biznes ma’lumotlarini yuklab bo‘lmadi.', loadError);
      setBusiness(null);
      setBranches([]);
      updateView({ error: loadError?.message || 'Biznes ma’lumotlarini yuklab bo‘lmadi.' });
    } finally {
      if (currentRequest === requestId.current) updateView({ loading: false });
    }
  }, [targetBusinessId]);

  useEffect(() => {
    loadBusiness();
  }, [loadBusiness]);

  if (loading) return { variant: 0 as const };
  if (error || !business) {
    return { variant: 1 as const, error, loadBusiness };
  }

  return {
    variant: 2 as const,
    businessId,
    targetBusinessId,
    searchParams,
    business: { ...business, is_active: selectedBusiness?.is_active ?? business.is_active },
    branches,
    setBusiness,
    onClickBusiness: () => router.push(`/business/${targetBusinessId}/branches/new`),
    onValueChangeCouriersSettings: (tab) => {
      const next = new URLSearchParams(searchParams);
      if (tab === 'settings') next.delete('tab');
      else next.set('tab', tab);
      setSearchParams(next, { replace: true });
    },
  };
}
