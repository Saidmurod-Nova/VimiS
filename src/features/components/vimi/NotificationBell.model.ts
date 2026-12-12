import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { isSupabaseMode, supabase } from '@/lib/supabase/supabase';
import { useAuth } from '@/lib/providers/AuthContext';

export const notificationColumns = 'id,recipient_id,type,title,message,link,data,is_read,created_at';
export function relativeTime(timestamp) {
  const elapsedSeconds = (Date.now() - new Date(timestamp).getTime()) / 1000;
  if (!Number.isFinite(elapsedSeconds)) return '';
  if (Math.abs(elapsedSeconds) < 45) return 'Hozir';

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
  const [unit, seconds] = units.find(([, unitSeconds]) => Math.abs(elapsedSeconds) >= unitSeconds) || units[6];
  return new Intl.RelativeTimeFormat('uz', { numeric: 'auto' }).format(
    -Math.round(elapsedSeconds / seconds),
    unit,
  );
}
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
    if (url.origin !== window.location.origin) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export function useNotificationBellModel() {
  const router = useRouter();
  const { user } = useAuth();
  const requestId = useRef(0);
  const [{ open, loading, error, realtimeError, savingAll, updatingId }, updateView] = useDraft(
    {
      open: false,
      loading: true,
      error: '',
      realtimeError: false,
      savingAll: false,
      updatingId: '',
    },
    'NotificationBell',
  );
  const [{ notifications, unreadCount }, { notifications: setNotifications, unreadCount: setUnreadCount }] =
    useScreenFields('NotificationBell', {
      notifications: [],
      unreadCount: 0,
    });

  const loadNotifications = useCallback(async () => {
    const activeRequestId = ++requestId.current;
    if (!user?.id || !isSupabaseMode || !supabase) {
      setNotifications([]);
      setUnreadCount(0);
      updateView({ error: 'Bildirishnomalar uchun Supabase hisobiga kirish kerak.' });
      updateView({ loading: false });
      return;
    }

    updateView({ loading: true });
    updateView({ error: '' });
    try {
      const [listResult, countResult] = await Promise.all([
        supabase
          .from('notifications')
          .select(notificationColumns)
          .eq('recipient_id', user.id)
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('notifications')
          .select('id', { count: 'exact', head: true })
          .eq('recipient_id', user.id)
          .eq('is_read', false),
      ]);
      if (listResult.error) throw listResult.error;
      if (countResult.error) throw countResult.error;
      if (activeRequestId !== requestId.current) return;
      setNotifications(listResult.data || []);
      setUnreadCount(countResult.count || 0);
    } catch (loadError) {
      console.error('Bildirishnomalarni yuklab bo‘lmadi.', loadError);
      if (activeRequestId === requestId.current) {
        updateView({ error: 'Bildirishnomalarni yuklab bo‘lmadi. Qayta urinib ko‘ring.' });
      }
    } finally {
      if (activeRequestId === requestId.current) updateView({ loading: false });
    }
  }, [user?.id]);

  useEffect(() => {
    loadNotifications();
    updateView({ realtimeError: false });
    if (!user?.id || !isSupabaseMode || !supabase) {
      return () => {
        requestId.current += 1;
      };
    }

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${user.id}`,
        },
        loadNotifications,
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          updateView({ realtimeError: false });
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error(`Bildirishnomalar Realtime holati: ${status}`);
          updateView({ realtimeError: true });
        }
      });

    return () => {
      requestId.current += 1;
      void supabase.removeChannel(channel);
    };
  }, [loadNotifications, user?.id]);

  const markOneAsRead = async (notification) => {
    const internalPath = notification.link ? getInternalPath(notification.link) : null;
    updateView({ updatingId: notification.id });
    updateView({ error: '' });
    try {
      if (!notification.is_read) {
        if (!supabase || !user?.id) throw new Error('Supabase hisobiga kirilmadi.');
        const { data: updatedRows, error: updateError } = await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('id', notification.id)
          .eq('recipient_id', user.id)
          .select('id');
        if (updateError) throw updateError;
        if (!updatedRows?.length) throw new Error('Bildirishnoma yangilanmadi.');

        setNotifications((current) =>
          current.map((item) => (item.id === notification.id ? { ...item, is_read: true } : item)),
        );
        setUnreadCount((count) => Math.max(0, count - 1));
      }

      if (notification.link && !internalPath) {
        updateView({ error: 'Bildirishnoma havolasi xavfsiz ichki manzil emas.' });
        return;
      }
      updateView({ open: false });
      if (internalPath) router.push(internalPath);
    } catch (updateError) {
      console.error('Bildirishnomani o‘qilgan deb belgilab bo‘lmadi.', updateError);
      updateView({ error: 'Bildirishnomani yangilab bo‘lmadi. Qayta urinib ko‘ring.' });
    } finally {
      updateView({ updatingId: '' });
    }
  };

  const markAllAsRead = async () => {
    if (!supabase || !user?.id) {
      updateView({ error: 'Supabase hisobiga kirilmadi.' });
      return;
    }
    updateView({ savingAll: true });
    updateView({ error: '' });
    try {
      const { data: updatedRows, error: updateError } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('recipient_id', user.id)
        .eq('is_read', false)
        .select('id');
      if (updateError) throw updateError;
      if (unreadCount > 0 && !updatedRows?.length) {
        throw new Error('O‘qilmagan bildirishnomalar yangilanmadi.');
      }
      setNotifications((current) => current.map((item) => ({ ...item, is_read: true })));
      setUnreadCount(0);
    } catch (updateError) {
      console.error('Barcha bildirishnomalarni yangilab bo‘lmadi.', updateError);
      updateView({ error: 'Bildirishnomalarni yangilab bo‘lmadi. Qayta urinib ko‘ring.' });
    } finally {
      updateView({ savingAll: false });
    }
  };

  return {
    open,
    loading,
    error,
    realtimeError,
    savingAll,
    updatingId,
    notifications,
    unreadCount,
    loadNotifications,
    markAllAsRead,
    onOpenChangeOpen: (nextOpen) => {
      updateView({ open: nextOpen });
      if (nextOpen) loadNotifications();
    },
    onClickNotification: (notification) => () => markOneAsRead(notification),
    onClickOpen: () => {
      updateView({ open: false });
      router.push('/notifications');
    },
  };
}
