import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useEffect } from 'react';
import { useCourierDemo } from '@/lib/providers/CourierDemoContext';
import { listPublicCategories } from '@/lib/supabase/supabaseCatalog';
import { listCourierBusinessInvites, replyToBusinessCourierInvite } from '@/lib/supabase/supabaseCourier';

export const activeStatuses = ['accepted', 'picked_up', 'on_the_way'];

export function useCourierDashboardModel() {
  const {
    deliveries,
    availableDeliveries,
    courierCode,
    isOnline,
    busy,
    activeCount,
    categoryIds,
    workSchedule,
    profileConfigured,
    loading,
    error,
    refresh,
    saveCourierProfile,
    authorizationStatus,
  } = useCourierDemo();
  const revision = useTableRevision('categories', 'CourierAssignments');
  const [
    { categories, selectedCategoryIds, schedule, invites, filterOpen },
    {
      categories: setCategories,
      selectedCategoryIds: setSelectedCategoryIds,
      schedule: setSchedule,
      invites: setInvites,
      filterOpen: setFilterOpen,
    },
  ] = useScreenFields('CourierDashboard', {
    categories: [],
    selectedCategoryIds: categoryIds,
    schedule: workSchedule,
    invites: [],
    filterOpen: false,
  });
  const [{ savingProfile, replyingInviteId, orderStatus }, updateView] = useDraft(
    {
      savingProfile: false,
      replyingInviteId: '',
      orderStatus: 'all',
    },
    'Dashboard',
  );
  const available = isOnline ? availableDeliveries : [];
  const active = deliveries.filter(
    (delivery) =>
      activeStatuses.includes(delivery.status) && (orderStatus === 'all' || delivery.status === orderStatus),
  );
  const setupRequired = authorizationStatus === 'approved' && !profileConfigured;
  const days = [
    ['mon', 'Dushanba'],
    ['tue', 'Seshanba'],
    ['wed', 'Chorshanba'],
    ['thu', 'Payshanba'],
    ['fri', 'Juma'],
    ['sat', 'Shanba'],
    ['sun', 'Yakshanba'],
  ];

  useEffect(() => {
    setSelectedCategoryIds(categoryIds);
  }, [categoryIds]);

  useEffect(() => {
    if (workSchedule.length) setSchedule(workSchedule);
  }, [workSchedule]);

  useEffect(() => {
    void listPublicCategories()
      .then(setCategories)
      .catch((loadError) => console.error('Kuryer kategoriyalarini yuklab bo‘lmadi.', loadError));
    void listCourierBusinessInvites()
      .then(setInvites)
      .catch((loadError) => console.error('Biznes takliflarini yuklab bo‘lmadi.', loadError));
  }, [revision]);

  const replyInvite = async (invite, response) => {
    updateView({ replyingInviteId: invite.business_id });
    try {
      await replyToBusinessCourierInvite(invite.business_id, response);
      setInvites((current) => current.filter((item) => item.business_id !== invite.business_id));
    } catch (replyError) {
      console.error('Biznes taklifiga javob bera bo‘lmadi.', replyError);
    } finally {
      updateView({ replyingInviteId: '' });
    }
  };

  const normalizedSchedule = (source = schedule) => {
    const existing = new Map<string, { day: string; enabled: boolean; start: string; end: string }>(
      (source || []).map((item) => [item.day, item]),
    );
    return days.map(([day, label]) => {
      const item = existing.get(day);
      return {
        day,
        label,
        enabled: Boolean(item?.enabled),
        start: item?.start || '09:00',
        end: item?.end || '18:00',
      };
    });
  };

  const rows = normalizedSchedule();
  const unchanged =
    JSON.stringify([...selectedCategoryIds].sort()) === JSON.stringify([...categoryIds].sort()) &&
    JSON.stringify(rows) === JSON.stringify(normalizedSchedule(workSchedule));

  const updateDay = (day, patch) => {
    setSchedule((current) => {
      const map = new Map<string, { day: string; enabled: boolean; start: string; end: string }>(
        (current || []).map((item) => [item.day, item]),
      );
      const old = map.get(day) || { day, enabled: false, start: '09:00', end: '18:00' };
      map.set(day, { ...old, ...patch });
      return [...map.values()].filter((item) => days.some(([value]) => value === item.day));
    });
  };

  const saveProfile = async () => {
    if (unchanged || savingProfile || !selectedCategoryIds.length) return;
    if (!rows.some((row) => row.enabled)) return;
    updateView({ savingProfile: true });
    try {
      await saveCourierProfile(selectedCategoryIds, rows);
    } finally {
      updateView({ savingProfile: false });
    }
  };

  return {
    courierCode,
    isOnline,
    busy,
    activeCount,
    loading,
    error,
    refresh,
    authorizationStatus,
    categories,
    selectedCategoryIds,
    invites,
    filterOpen,
    setFilterOpen,
    savingProfile,
    replyingInviteId,
    orderStatus,
    available,
    active,
    setupRequired,
    rows,
    unchanged,
    saveProfile,
    onClickSetFilterOpen: () => setFilterOpen(true),
    onClickOrderStatus: (key) => () => updateView({ orderStatus: key }),
    onClickInvite: (invite) => () => replyInvite(invite, 'rejected'),
    onClickInvite2: (invite) => () => replyInvite(invite, 'accepted'),
    onCheckedChangeChecked: (category) => (next) =>
      setSelectedCategoryIds((current) =>
        next ? [...new Set([...current, category.id])] : current.filter((id) => id !== category.id),
      ),
    onCheckedChangeRowEnabled: (row) => (enabled) => updateDay(row.day, { enabled: Boolean(enabled) }),
    onChangeRowStart: (row) => (event) => updateDay(row.day, { start: event.target.value }),
    onChangeRowEnd: (row) => (event) => updateDay(row.day, { end: event.target.value }),
  };
}
