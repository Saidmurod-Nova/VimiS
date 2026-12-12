import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getBranch as getBranchSupabase, getPublicBusinessById } from '@/lib/supabase/supabaseCatalog';
import { MapPin, Phone, Clock } from 'lucide-react';
import { openInMaps } from '@/lib/geo/maps';

export function useBuyerBranchModel() {
  const revision = useTableRevision('branches', 'businesses');
  const { branchId } = useParams();
  const router = useRouter();
  const [{ branch }, { branch: setBranch }] = useScreenFields('BuyerBranch', {
    branch: null,
  });
  const [{ loading }, updateView] = useDraft(
    {
      loading: true,
    },
    'BuyerBranch',
  );

  useEffect(() => {
    let current = true;
    (async () => {
      try {
        const record = await getBranchSupabase(branchId);
        const owner = record?.is_active && (await getPublicBusinessById(record.business_id));
        if (current)
          setBranch(
            owner
              ? {
                  ...record,
                  working_hours: owner.hours_enabled
                    ? owner.opens_at.slice(0, 5) + ' — ' + owner.closes_at.slice(0, 5)
                    : '24/7',
                }
              : null,
          );
      } catch {
        if (current) setBranch(null);
      } finally {
        if (current) updateView({ loading: false });
      }
    })();
    return () => {
      current = false;
    };
  }, [branchId, revision]);

  if (loading) return { variant: 0 as const };
  if (!branch) return { variant: 1 as const };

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
    variant: 2 as const,
    branch,
    rows,
    onClickBranch: () => router.push(`/branch/${branchId}/products`),
    onClickOpenInMaps: () => openInMaps(branch.latitude, branch.longitude, branch.name),
  };
}
