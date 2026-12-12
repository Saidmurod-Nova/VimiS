import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { MapPin, Phone, Clock } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { openInMaps } from '@/lib/geo/maps';
import { supabase } from '@/lib/supabase/supabase';

export function useBranchDetailModel() {
  const revision = useTableRevision('branches');
  const { id, businessId, branchId } = useParams();
  const ownerBusinessId = businessId || id;
  const router = useRouter();
  const { toast } = useToast();
  const [{ branch, confirm }, { branch: setBranch, confirm: setConfirm }] = useScreenFields('BranchDetail', {
    branch: null,
    confirm: false,
  });
  const [{ loading, error, saving }, updateView] = useDraft(
    {
      loading: true,
      error: '',
      saving: false,
    },
    'BranchDetail',
  );

  useEffect(() => {
    (async () => {
      if (!ownerBusinessId) return;
      updateView({ loading: true });
      updateView({ error: '' });
      try {
        const { data, error } = await supabase.from('branches').select('*').eq('id', branchId).single();
        if (error) throw error;
        setBranch(data?.business_id === ownerBusinessId ? data : null);
      } catch (err) {
        console.error('Filial ma’lumotlarini yuklab bo‘lmadi.', err);
        updateView({ error: err?.message || 'Filial ma’lumotlarini yuklab bo‘lmadi.' });
        setBranch(null);
      } finally {
        updateView({ loading: false });
      }
    })();
  }, [ownerBusinessId, branchId, revision]);

  const toggleActive = async () => {
    setConfirm(false);
    updateView({ saving: true });
    try {
      const { data, error } = await supabase
        .from('branches')
        .update({ is_active: !branch.is_active })
        .eq('id', branchId)
        .select()
        .single();
      if (error) throw error;
      setBranch(data);
      toast({ title: branch.is_active ? 'Filial faolsizlantirildi' : 'Filial faollashtirildi' });
    } catch {
      toast({ title: 'Amalga oshmadi', variant: 'destructive' });
    } finally {
      updateView({ saving: false });
    }
  };

  if (loading) return { variant: 0 as const, ownerBusinessId };
  if (error) return { variant: 1 as const, ownerBusinessId, error };
  if (!branch) return { variant: 2 as const, ownerBusinessId };

  const rows = [
    {
      icon: MapPin,
      label: 'Manzil',
      value:
        [branch.city, branch.region].filter(Boolean).join(', ') + (branch.address ? ' · ' + branch.address : ''),
    },
    { icon: Phone, label: 'Telefon', value: branch.phone || '—' },
    { icon: Clock, label: 'Ish vaqti', value: branch.working_hours || '—' },
  ];

  return {
    variant: 3 as const,
    ownerBusinessId,
    branch,
    confirm,
    setConfirm,
    saving,
    toggleActive,
    rows,
    onClickBusiness: () => router.push(`/business/${ownerBusinessId}/branches/${branchId}/edit`),
    onClickBusiness2: () => router.push(`/business/${ownerBusinessId}/branches/${branchId}/inventory`),
    onClickOpenInMaps: () => openInMaps(branch.latitude, branch.longitude, branch.name),
    onClickSetConfirm: () => setConfirm(true),
  };
}
