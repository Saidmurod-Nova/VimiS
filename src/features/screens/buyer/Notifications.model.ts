import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useCallback, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { BellRing, PackageCheck, ShieldCheck, Store } from 'lucide-react';
import { requireSupabase } from '@/lib/supabase/supabase';
import { useAuth } from '@/lib/providers/AuthContext';

export const COLUMNS = 'id,recipient_id,type,title,message,link,data,is_read,created_at';
export function getInternalPath(link) {
  if (
    typeof link !== 'string' ||
    !link.startsWith('/') ||
    link.startsWith('//') ||
    /[\\\u0000-\u001f]/.test(link)
  ) {
    return null;
  }
  try {
    const url = new URL(link, window.location.origin);
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
}
export function relativeTime(timestamp) {
  const seconds = (Date.now() - new Date(timestamp).getTime()) / 1000;
  if (!Number.isFinite(seconds)) return '';
  if (Math.abs(seconds) < 45) return 'Hozir';
  /** @type {Array<[Intl.RelativeTimeFormatUnit, number]>} */
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
    ['second', 1],
  ];
  const [unit, size] = units.find(([, duration]) => Math.abs(seconds) >= duration) || units[6];
  return new Intl.RelativeTimeFormat('uz', { numeric: 'auto' }).format(-Math.round(seconds / size), unit);
}
export function notificationIcon(type) {
  const normalized = String(type || '').toLowerCase();
  if (normalized.includes('order')) return PackageCheck;
  if (normalized.includes('business') || normalized.includes('store')) return Store;
  if (normalized.includes('security') || normalized.includes('account')) return ShieldCheck;
  return BellRing;
}

export function useNotificationsModel() {
  const revision = useTableRevision('Notifications');
  const router = useRouter();
  const { user } = useAuth();
  const [{ notifications }, { notifications: setNotifications }] = useScreenFields('Notifications', {
    notifications: [],
  });
  const [{ loading, error, filter, typeFilter, savingAll, updatingId }, updateView] = useDraft(
    {
      loading: true,
      error: '',
      filter: 'all',
      typeFilter: 'all',
      savingAll: false,
      updatingId: '',
    },
    'Notifications',
  );

  const loadNotifications = useCallback(async () => {
    if (!user?.id) {
      setNotifications([]);
      updateView({ error: 'Bildirishnomalarni ko‘rish uchun tizimga kiring.' });
      updateView({ loading: false });
      return;
    }
    updateView({ loading: true });
    updateView({ error: '' });
    try {
      const { data, error: loadError } = await requireSupabase()
        .from('notifications')
        .select(COLUMNS)
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100);
      if (loadError) throw loadError;
      setNotifications(data || []);
    } catch (loadError) {
      console.error('Bildirishnomalarni yuklab bo‘lmadi.', loadError);
      updateView({ error: 'Bildirishnomalarni yuklab bo‘lmadi. Qayta urinib ko‘ring.' });
    } finally {
      updateView({ loading: false });
    }
  }, [user?.id]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications, revision]);

  const unreadCount = useMemo(() => notifications.filter((item) => !item.is_read).length, [notifications]);
  const typeOptions = useMemo(
    () => [...new Set(notifications.map((item) => item.type).filter(Boolean))],
    [notifications],
  );
  const visibleNotifications = useMemo(
    () =>
      notifications.filter((item) => {
        if (filter === 'unread' && item.is_read) return false;
        if (filter === 'read' && !item.is_read) return false;
        if (typeFilter !== 'all' && item.type !== typeFilter) return false;
        return true;
      }),
    [notifications, filter, typeFilter],
  );

  const openNotification = async (item) => {
    const path = item.link ? getInternalPath(item.link) : null;
    if (item.link && !path) {
      updateView({ error: 'Bildirishnoma havolasi xavfsiz ichki manzil emas.' });
      return;
    }
    updateView({ updatingId: item.id });
    updateView({ error: '' });
    try {
      if (!item.is_read) {
        const { data, error: updateError } = await requireSupabase()
          .from('notifications')
          .update({ is_read: true })
          .eq('id', item.id)
          .eq('recipient_id', user.id)
          .select('id');
        if (updateError) throw updateError;
        if (!data?.length) throw new Error('Bildirishnoma yangilanmadi.');
        setNotifications((current) =>
          current.map((notification) =>
            notification.id === item.id ? { ...notification, is_read: true } : notification,
          ),
        );
      }
      if (path) router.push(path);
    } catch (updateError) {
      console.error('Bildirishnomani o‘qilgan deb belgilab bo‘lmadi.', updateError);
      updateView({ error: 'Bildirishnomani yangilab bo‘lmadi. Qayta urinib ko‘ring.' });
    } finally {
      updateView({ updatingId: '' });
    }
  };

  const markAllAsRead = async () => {
    if (!user?.id || unreadCount === 0) return;
    updateView({ savingAll: true });
    updateView({ error: '' });
    try {
      const { data, error: updateError } = await requireSupabase()
        .from('notifications')
        .update({ is_read: true })
        .eq('recipient_id', user.id)
        .eq('is_read', false)
        .select('id');
      if (updateError) throw updateError;
      if (!data?.length) throw new Error('O‘qilmagan bildirishnomalar yangilanmadi.');
      setNotifications((current) => current.map((item) => ({ ...item, is_read: true })));
    } catch (updateError) {
      console.error('Bildirishnomalarni o‘qilgan deb belgilab bo‘lmadi.', updateError);
      updateView({ error: 'Bildirishnomalarni yangilab bo‘lmadi. Qayta urinib ko‘ring.' });
    } finally {
      updateView({ savingAll: false });
    }
  };

  return {
    notifications,
    loading,
    error,
    filter,
    typeFilter,
    savingAll,
    updatingId,
    loadNotifications,
    unreadCount,
    typeOptions,
    visibleNotifications,
    markAllAsRead,
    onClickFilter: (item) => () => updateView({ filter: item.key }),
    onChangeTypeFilter: (event) => updateView({ typeFilter: event.target.value }),
    onClickOpenNotification: (item) => () => openNotification(item),
  };
}
