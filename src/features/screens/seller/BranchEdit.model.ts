import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  getBranch as getBranchSupabase,
  updateBranch as updateBranchSupabase,
} from '@/lib/supabase/supabaseCatalog';
import { useToast } from '@/components/ui/use-toast';

export function useBranchEditModel() {
  const { id, businessId, branchId } = useParams();
  const ownerBusinessId = businessId || id;
  const router = useRouter();
  const { toast } = useToast();
  const [{ branch }, { branch: setBranch }] = useScreenFields('BranchEdit', {
    branch: null,
  });
  const [{ loading, saving, error }, updateView] = useDraft(
    {
      loading: true,
      saving: false,
      error: '',
    },
    'BranchEdit',
  );

  useEffect(() => {
    (async () => {
      updateView({ error: '' });
      try {
        const record = await getBranchSupabase(branchId);
        setBranch(record?.business_id === ownerBusinessId ? record : null);
      } catch (e) {
        console.error('Filialni yuklab bo‘lmadi.', e);
        updateView({ error: e?.message || 'Filialni yuklab bo‘lmadi.' });
      } finally {
        updateView({ loading: false });
      }
    })();
  }, [branchId, ownerBusinessId]);

  const onSubmit = async (data) => {
    updateView({ saving: true });
    const payload: Record<string, unknown> = {
      branch_id: branchId,
      name: data.name,
      address: data.address,
      phone: data.phone,
      working_hours: data.working_hours,
      latitude: data.latitude,
      longitude: data.longitude,
    };
    if (data.geo) {
      payload.geo_area_id = data.geo.geo_area_id;
      payload.country = data.geo.country;
      payload.region = data.geo.region;
      payload.city = data.geo.city;
      payload.district = data.geo.district;
    }
    try {
      const { branch_id, ...patch } = payload;
      await updateBranchSupabase(branchId, patch);
      toast({ title: 'Filial yangilandi' });
      router.push(`/business/${ownerBusinessId}/branches/${branchId}`);
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Yangilanmadi', variant: 'destructive' });
    } finally {
      updateView({ saving: false });
    }
  };

  if (loading) return { variant: 0 as const, branchId, ownerBusinessId };
  if (error) return { variant: 1 as const, branchId, ownerBusinessId, error };
  if (!branch) return { variant: 2 as const, branchId, ownerBusinessId };
  return { variant: 3 as const, branchId, ownerBusinessId, branch, loading, saving, onSubmit };
}
