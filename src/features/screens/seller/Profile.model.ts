import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/providers/AuthContext';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useProfileModel() {
  const { user, logout } = useAuth();
  const { selectedBusiness } = useBusiness();
  const router = useRouter();
  const openBusiness = (tab) => {
    if (!selectedBusiness) {
      router.push('/business');
      return;
    }
    if (tab === 'telegram') {
      router.push(`/business/${selectedBusiness.id}/telegram`);
      return;
    }
    router.push(`/business/${selectedBusiness.id}/settings${tab === 'branches' ? '?tab=branches' : ''}`);
  };

  return {
    user,
    onClickBusiness: () => router.push('/business'),
    onClickOpenBusiness: () => openBusiness('branches'),
    onClickLocations: () => router.push('/locations?from=/seller/profile'),
    onClickOpenBusiness2: () => openBusiness('settings'),
    onClickOpenBusiness3: () => openBusiness('telegram'),
    onClickSettingsRow: () => router.push('/'),
    onClickSettingsRow2: () => logout(),
  };
}
