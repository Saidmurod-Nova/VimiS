import { useNotificationBellModel, relativeTime } from '@/features/components/vimi/NotificationBell.model';
import { ArrowUpRight, Bell, Check, LoaderCircle } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

/**
 * @typedef {object} NotificationRecord
 * @property {string} id
 * @property {string} recipient_id
 * @property {string | null} type
 * @property {string} title
 * @property {string | null} message
 * @property {string | null} link
 * @property {Record<string, unknown> | null} data
 * @property {boolean} is_read
 * @property {string} created_at
 */

export default function NotificationBell() {
  const model = useNotificationBellModel();
  const {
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
  } = model;
  return (
    <Popover open={open} onOpenChange={model.onOpenChangeOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Bildirishnomalar${unreadCount > 0 ? `, ${unreadCount} ta o‘qilmagan` : ''}`}
          aria-expanded={open}
          className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card/60 text-foreground transition hover:bg-accent"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="liquid-surface w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl p-0"
      >
        <div className="flex flex-col items-start justify-between gap-2 border-b border-border px-4 py-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold">Bildirishnomalar</h2>
            <p className="text-xs text-muted-foreground">
              {unreadCount ? `${unreadCount} ta o‘qilmagan` : 'Yangi xabarlar'}
            </p>
          </div>
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || savingAll}
            className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-primary transition hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingAll ? 'Saqlanmoqda...' : 'Hammasini o‘qilgan deb belgilash'}
          </button>
        </div>
        {error && (
          <div
            role="alert"
            className="border-b border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            <p>{error}</p>
            <button type="button" onClick={loadNotifications} className="mt-1 font-semibold underline">
              Qayta urinish
            </button>
          </div>
        )}
        {realtimeError && (
          <p role="status" className="border-b border-border px-4 py-2 text-xs text-muted-foreground">
            Jonli yangilanishlar mavjud emas. Ro‘yxatni yangilash uchun panelni qayta oching.
          </p>
        )}
        <div className="max-h-[min(70vh,28rem)] overflow-y-auto">
          {loading ? (
            <div
              className="flex items-center justify-center gap-2 px-4 py-12 text-sm text-muted-foreground"
              role="status"
            >
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              Yuklanmoqda...
            </div>
          ) : notifications.length === 0 && !error ? (
            <p className="px-4 py-12 text-center text-sm text-muted-foreground">Hozircha bildirishnomalar yo‘q.</p>
          ) : (
            <ul>
              {notifications.map((notification) => (
                <li key={notification.id} className="border-b border-border/70 last:border-0">
                  <button
                    type="button"
                    onClick={model.onClickNotification(notification)}
                    disabled={updatingId === notification.id}
                    className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-secondary/70 disabled:opacity-60 ${notification.is_read ? '' : 'bg-primary/[0.04]'}`}
                  >
                    <span
                      className="mt-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                      aria-hidden="true"
                    >
                      {notification.is_read ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-primary" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold">{notification.title}</span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          {relativeTime(notification.created_at)}
                        </span>
                      </span>
                      {notification.message && (
                        <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                          {notification.message}
                        </span>
                      )}
                      <span className="sr-only">{notification.is_read ? 'O‘qilgan' : 'O‘qilmagan'}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          type="button"
          onClick={model.onClickOpen}
          className="flex min-h-11 w-full items-center justify-center gap-2 border-t border-border/70 px-4 text-sm font-semibold text-primary transition hover:bg-primary/5"
        >
          Barcha bildirishnomalar
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </PopoverContent>
    </Popover>
  );
}
