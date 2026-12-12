import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useCallback, useEffect } from 'react';
import { listBusinessCouriers, sendBusinessCourierInvite } from '@/lib/supabase/supabaseCourier';

export function useCouriersTabModel({ businessId }) {
  const revision = useTableRevision('CourierAssignments');
  const [{ couriers }, { couriers: setCouriers }] = useScreenFields('CouriersTab', {
    couriers: [],
  });
  const [{ loading, error, search, updatingId }, updateView] = useDraft(
    {
      loading: true,
      error: '',
      search: '',
      updatingId: '',
    },
    'CouriersTab',
  );

  const load = useCallback(async () => {
    updateView({ loading: true });
    updateView({ error: '' });
    try {
      setCouriers(await listBusinessCouriers(businessId));
    } catch (loadError) {
      updateView({ error: loadError?.message || 'Kuryerlar ro‘yxatini yuklab bo‘lmadi.' });
    } finally {
      updateView({ loading: false });
    }
  }, [businessId]);

  useEffect(() => {
    load();
  }, [load, revision]);

  const sendInvite = async (courier) => {
    updateView({ updatingId: courier.courier_id });
    try {
      await sendBusinessCourierInvite(businessId, courier.courier_id);
      setCouriers((current) =>
        current.map((item) =>
          item.courier_id === courier.courier_id
            ? { ...item, invite_status: 'pending', is_assigned: false }
            : item,
        ),
      );
    } catch (toggleError) {
      updateView({ error: toggleError?.message || 'Kuryerni yangilab bo‘lmadi.' });
    } finally {
      updateView({ updatingId: '' });
    }
  };

  const filtered = couriers.filter((courier) =>
    `${courier.full_name} ${courier.phone} ${courier.courier_code}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  if (loading) return { variant: 0 as const };
  if (error) return { variant: 1 as const, error, load };

  return {
    variant: 2 as const,
    search,
    updatingId,
    filtered,
    onChangeSearch: (event) => updateView({ search: event.target.value }),
    onClickCourier: (courier) => () => sendInvite(courier),
  };
}
