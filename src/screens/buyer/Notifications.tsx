import {
  useNotificationsModel,
  relativeTime,
  notificationIcon,
} from '@/features/screens/buyer/Notifications.model';
import { ArrowUpRight, Bell, Check, CheckCheck, Circle, LoaderCircle, RefreshCw } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';

const FILTERS = [
  { key: 'all', label: 'Barchasi' },
  { key: 'unread', label: 'O‘qilmagan' },
  { key: 'read', label: 'O‘qilgan' },
];

export default function Notifications() {
  const model = useNotificationsModel();
  const {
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
  } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-6">
      <PageHeader
        title="Bildirishnomalar"
        subtitle="Buyurtma, do‘kon va hisobingizga tegishli yangiliklar."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadNotifications}
              disabled={loading}
              aria-label="Yangilash"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card transition hover:bg-secondary disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0 || savingAll}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
            >
              {savingAll ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Hammasini o‘qish</span>
              <span className="sm:hidden">O‘qish</span>
            </button>
          </div>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2">
        <article className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-xs text-muted-foreground">Jami bildirishnomalar</span>
            <strong className="mt-1 block font-display text-xl">{notifications.length}</strong>
          </span>
        </article>
        <article className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-warning/10 text-warning">
            <Circle className="h-4 w-4 fill-current" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-xs text-muted-foreground">O‘qilmagan</span>
            <strong className="mt-1 block font-display text-xl">{unreadCount}</strong>
          </span>
        </article>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={model.onClickFilter(item)}
              aria-pressed={filter === item.key}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-medium transition ${filter === item.key ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
            >
              {item.label}
              {item.key === 'unread' ? ` · ${unreadCount}` : ''}
            </button>
          ))}
        </div>
        {typeOptions.length > 1 && (
          <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            Bildirishnoma turi
            <select
              value={typeFilter}
              onChange={model.onChangeTypeFilter}
              className="h-9 min-w-36 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
            >
              <option value="all">Barcha turlar</option>
              {typeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}
      {loading ? (
        <div className="rounded-2xl border border-border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
          <LoaderCircle className="mx-auto mb-2 h-5 w-5 animate-spin" />
          Yuklanmoqda...
        </div>
      ) : visibleNotifications.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center sm:p-10">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
            <Bell className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-3 font-display text-base font-semibold">
            {notifications.length ? 'Bu filtrda bildirishnoma yo‘q' : 'Hozircha bildirishnomalar yo‘q'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {notifications.length
              ? 'Boshqa filtr turini tanlab ko‘ring.'
              : 'Buyurtma va do‘konlaringiz yangiliklari shu yerda ko‘rinadi.'}
          </p>
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="font-display text-sm font-semibold">So‘nggi xabarlar</h2>
            <span className="text-xs text-muted-foreground">{visibleNotifications.length} ta</span>
          </div>
          <ul className="divide-y divide-border">
            {visibleNotifications.map((item) => {
              const Icon = notificationIcon(item.type);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={model.onClickOpenNotification(item)}
                    disabled={updatingId === item.id}
                    className={`flex w-full items-start gap-3 px-4 py-4 text-left transition hover:bg-secondary/60 disabled:opacity-60 sm:px-5 ${item.is_read ? '' : 'bg-primary/[0.045]'}`}
                  >
                    <span
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.is_read ? 'bg-secondary text-muted-foreground' : 'bg-primary/10 text-primary'}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <span className={`text-sm ${item.is_read ? 'font-medium' : 'font-semibold'}`}>
                          {item.title}
                        </span>
                        <span className="text-xs text-muted-foreground">{relativeTime(item.created_at)}</span>
                      </span>
                      {item.message && (
                        <span className="mt-1 block whitespace-pre-line text-sm leading-5 text-muted-foreground">
                          {item.message}
                        </span>
                      )}
                      {item.link && (
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary">
                          Tafsilotlarni ko‘rish <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    {!item.is_read && (
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="O‘qilmagan" />
                    )}
                    {updatingId === item.id && (
                      <LoaderCircle
                        className="mt-2 h-4 w-4 shrink-0 animate-spin text-muted-foreground"
                        aria-label="Yangilanmoqda"
                      />
                    )}
                    {item.is_read && updatingId !== item.id && (
                      <Check className="mt-2 h-4 w-4 shrink-0 text-muted-foreground/60" aria-label="O‘qilgan" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
