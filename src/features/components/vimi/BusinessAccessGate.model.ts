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
  if (access.isLoading) return { variant: 0 as const };
  if (access.isError) return { variant: 1 as const, access };
  if (current?.configured && !current.unlocked) {
    return { variant: 2 as const, businessId, current };
  }
  if (loading) return { variant: 3 as const };
  if (error) return { variant: 4 as const, error, refresh };
  if (!business) {
    return { variant: 5 as const };
  }
  return { variant: 6 as const, children };
}
