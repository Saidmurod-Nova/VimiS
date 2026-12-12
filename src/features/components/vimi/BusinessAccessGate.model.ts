import { useDraft } from '@/lib/store/hooks/useDraft';
import { useParams } from 'next/navigation';
import { useAuth } from '@/lib/providers/AuthContext';
import { accountApi } from '@/lib/api/accountApi';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useBusinessAccessGateModel({ children }) {
  const { id, businessId } = useParams();
  const { businesses, loading, error, refresh } = useBusiness();
  const business = businesses.find((item) => item.id === (businessId || id));

  const { user } = useAuth();
  const access = accountApi.useAccessQuery(user?.id || '', {
    skip: !user,
    pollingInterval: 60000,
    refetchOnMountOrArgChange: true,
  });
  const current = access.currentData?.find((item) => item.business_id === (businessId || id));
  const [{ admitted }, update] = useDraft({ admitted: false }, user?.id + ':' + (businessId || id));
  if (access.isLoading || !user) return { variant: 0 as const };
  if (access.isError) return { variant: 1 as const, access };
  if (!current) return { variant: 5 as const };
  if (!admitted || !current.configured || !current.unlocked) {
    if (admitted && access.isFetching) return { variant: 0 as const };
    return { variant: 2 as const, current, admit: () => update({ admitted: true }) };
  }
  if (loading && !business) return { variant: 3 as const };
  if (error) return { variant: 4 as const, error, refresh };
  if (!business) {
    return { variant: 5 as const };
  }
  return { variant: 6 as const, children };
}
