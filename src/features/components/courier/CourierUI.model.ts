import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useCourierDemo } from '@/lib/providers/CourierDemoContext';

export function useDemoNoticeModel({ className = '' }) {
  const { isSupabaseBacked } = useCourierDemo();
  return { className, isSupabaseBacked };
}
export function useStatusPillModel({ status }) {
  const styles = {
    available: 'bg-primary/10 text-primary ring-primary/20',
    accepted:
      'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:ring-amber-900',
    picked_up: 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:ring-sky-900',
    on_the_way:
      'bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-950 dark:text-violet-200 dark:ring-violet-900',
    completed:
      'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-900',
    cancelled: 'bg-secondary text-muted-foreground ring-border',
  };
  return { status, styles };
}
export function useAvailabilityControlModel({ compact = false }) {
  const {
    isOnline,
    deliveries,
    updateAvailability,
    authorizationStatus,
    isSupabaseBacked,
    loading,
    error,
    refresh,
    requestCourierAccess,
  } = useCourierDemo();
  const [{ confirmOffline, requesting }, { confirmOffline: setConfirmOffline, requesting: setRequesting }] =
    useScreenFields('AvailabilityControl', {
      confirmOffline: false,
      requesting: false,
    });
  const activeCount = deliveries.filter((delivery) =>
    ['accepted', 'picked_up', 'on_the_way'].includes(delivery.status),
  ).length;

  const requestToggle = () => {
    if (isOnline && activeCount > 0) {
      setConfirmOffline(true);
      return;
    }
    updateAvailability(!isOnline);
  };

  const submitAccessRequest = async () => {
    setRequesting(true);
    await requestCourierAccess();
    setRequesting(false);
  };

  if (isSupabaseBacked && (loading || authorizationStatus !== 'approved')) {
    const statusMessages = {
      not_requested: 'Kuryerlik buyurtmalarini qabul qilish uchun administrator tasdig‘i kerak.',
      pending: 'Kuryerlik ruxsati so‘rovingiz administrator tomonidan ko‘rib chiqilmoqda.',
      rejected: 'Kuryerlik ruxsati so‘rovi rad etilgan. Batafsil ma’lumot uchun administratorga murojaat qiling.',
      suspended:
        'Kuryerlik ruxsati vaqtincha to‘xtatilgan. Faol buyurtmalaringizni ko‘rish uchun administratorga murojaat qiling.',
    };
    const statusLabel = {
      not_requested: 'Ruxsat so‘ralmagan',
      pending: 'Ko‘rib chiqilmoqda',
      rejected: 'Rad etilgan',
      suspended: 'To‘xtatilgan',
    };

    return {
      variant: 0 as const,
      authorizationStatus,
      loading,
      error,
      refresh,
      requesting,
      submitAccessRequest,
      statusMessages,
      statusLabel,
    };
  }

  return {
    variant: 1 as const,
    compact,
    isOnline,
    isSupabaseBacked,
    error,
    refresh,
    confirmOffline,
    setConfirmOffline,
    activeCount,
    requestToggle,
    onClickUpdateAvailability: (event) => {
      event.preventDefault();
      updateAvailability(false);
      setConfirmOffline(false);
    },
  };
}
