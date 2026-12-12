import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useCourierDemo } from '@/lib/providers/CourierDemoContext';

export function useCompletedDeliveriesModel() {
  const { deliveries, loading, error, refresh } = useCourierDemo();
  const [{ filterOpen }, { filterOpen: setFilterOpen }] = useScreenFields('CompletedDeliveries', {
    filterOpen: false,
  });
  const [{ archiveStatus }, updateView] = useDraft(
    {
      archiveStatus: 'all',
    },
    'Deliveries',
  );
  const archived = deliveries.filter(
    (delivery) => delivery.status === 'completed' || delivery.status === 'cancelled',
  );
  const completed = archived.filter((delivery) => archiveStatus === 'all' || delivery.status === archiveStatus);

  return {
    loading,
    error,
    refresh,
    filterOpen,
    setFilterOpen,
    archiveStatus,
    completed,
    onClickSetFilterOpen: () => setFilterOpen(true),
    onClickArchiveStatus: (key) => () => updateView({ archiveStatus: key }),
  };
}
