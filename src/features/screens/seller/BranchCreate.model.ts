import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRouter, useParams } from 'next/navigation';
import { createBranch as createBranchSupabase } from '@/lib/supabase/supabaseCatalog';
import { useToast } from '@/components/ui/use-toast';

export function useBranchCreateModel() {
  const { id, businessId } = useParams();
  const ownerBusinessId = businessId || id;
  const router = useRouter();
  const { toast } = useToast();
  const [{ loading }, updateView] = useDraft(
    {
      loading: false,
    },
    'BranchCreate',
  );

  const onSubmit = async (data) => {
    updateView({ loading: true });
    const payload: Record<string, unknown> = {
      business_id: ownerBusinessId,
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
      await createBranchSupabase(payload);
      toast({ title: 'Filial yaratildi' });
      router.push(`/business/${ownerBusinessId}/settings`);
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Filial yaratilmadi', variant: 'destructive' });
    } finally {
      updateView({ loading: false });
    }
  };

  return { ownerBusinessId, loading, onSubmit };
}
