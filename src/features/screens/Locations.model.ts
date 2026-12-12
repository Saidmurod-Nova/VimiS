import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useRouter, useSearchParams } from 'next/navigation';
import { useBuyer } from '@/lib/providers/BuyerContext';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useLocationsModel() {
  const queryParams = useSearchParams();
  const router = useRouter();
  const { selectedLocation } = useBuyer();
  const { selectedBusiness } = useBusiness();
  const [{ locationSheetOpen }, { locationSheetOpen: setLocationSheetOpen }] = useScreenFields('Locations', {
    locationSheetOpen: false,
  });
  const activeLocation =
    [selectedLocation?.city, selectedLocation?.region].filter(Boolean).join(', ') || 'Joylashuv tanlanmagan';
  const backTo = queryParams.get('from') === '/seller/profile' ? '/seller/profile' : '/profile';

  return {
    selectedBusiness,
    locationSheetOpen,
    setLocationSheetOpen,
    activeLocation,
    backTo,
    onClickActiveLocation: () => setLocationSheetOpen(true),
    onClickAddresses: () => router.push('/addresses'),
    onClickBusiness: () => router.push(`/business/${selectedBusiness.id}/settings?tab=branches`),
  };
}
