import { useProfileModel } from '@/features/screens/buyer/Profile.model';
import {
  MapPin,
  Pencil,
  MapPinned,
  Briefcase,
  RefreshCw,
  LogOut,
  Loader2,
  MonitorSmartphone,
  ShieldCheck,
  Trash2,
  MessageCircle,
  ChevronRight,
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import Avatar from '@/components/vimi/Avatar';
import { SettingsList, SettingsRow } from '@/components/vimi/SettingsList';

import { SecondaryButton } from '@/components/vimi/VimiButton';
import ConfirmDialog from '@/components/vimi/ConfirmDialog';
import { AvailabilityControl } from '@/components/courier/CourierUI';
import BusinessSelectorSheet from '@/components/vimi/seller/BusinessSelectorSheet';

export default function Profile() {
  const model = useProfileModel();
  const {
    user,
    businesses,
    businessesLoading,
    sessions,
    loadingSessions,
    busyAction,
    sessionError,
    confirmRevokeOthers,
    setConfirmRevokeOthers,
    locLabel,
    handleBusinessSelect,
  } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Profil</h1>

      <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
        <Avatar name={user?.full_name || 'Vimi user'} src={user?.avatar} size={64} />
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-foreground">{user?.full_name || 'Foydalanuvchi'}</h2>
          <p className="truncate text-sm text-muted-foreground">{user?.phone || user?.email || '—'}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3" aria-hidden="true" />
            {locLabel}
          </p>
        </div>
      </div>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold">Kuryerlik rejimi</h2>
            <p className="mt-1 text-xs text-muted-foreground">Shu hisobingiz bilan kuryer interfeysiga o‘ting.</p>
          </div>
          <button
            type="button"
            onClick={model.onClickCourier}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Kuryerlik bo‘limini ochish
          </button>
        </div>
        <AvailabilityControl compact />
      </section>

      <SettingsList>
        <SettingsRow icon={Pencil} label="Profilni tahrirlash" onClick={model.onClickProfile} />
        <SettingsRow icon={MapPinned} label="Joylashuvlar" onClick={model.onClickLocations} />
        <BusinessSelectorSheet
          businesses={businesses}
          selectedBusiness={null}
          loading={businessesLoading}
          title="Mening bizneslarim"
          onSelect={handleBusinessSelect}
          triggerContent={
            <button
              type="button"
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-secondary/40"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-secondary">
                <Briefcase className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="flex-1 text-sm font-medium">Mening bizneslarim</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </button>
          }
        />
        <SettingsRow icon={MessageCircle} label="Telegram botlari" onClick={model.onClickProfile2} />
      </SettingsList>

      {model.isSupabaseMode && (
        <Dialog open={model.devicesOpen} onOpenChange={model.toggleDevices}>
          <DialogTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:bg-secondary"
            >
              <ShieldCheck className="size-11 shrink-0 rounded-2xl bg-primary/10 p-2.5 text-primary" />
              <span className="flex-1 font-semibold">
                Qurilmalarni boshqarish
                <span className="block text-sm font-normal text-muted-foreground">
                  Faol sessiyalarni ko‘rish va tugatish
                </span>
              </span>
              <ChevronRight className="size-5 text-muted-foreground" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-card p-5 sm:rounded-3xl sm:p-7">
            <div className="space-y-2 pr-6">
              <DialogTitle className="text-xl">Qurilmalar va sessiyalar</DialogTitle>
              <DialogDescription>Notanish qurilmani ko‘rsangiz, uning sessiyasini o‘chiring.</DialogDescription>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">Faol qurilmalar ({sessions.length})</h3>
              <SecondaryButton
                className="h-9 px-3 text-xs"
                onClick={model.onClickSetConfirmRevokeOthers}
                disabled={!!busyAction || sessions.filter((session) => !session.isCurrent).length === 0}
              >
                {busyAction === 'others' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Boshqalarini chiqarish'}
              </SecondaryButton>
            </div>

            {sessionError && (
              <p role="alert" className="text-sm text-destructive">
                {sessionError}{' '}
                <button
                  type="button"
                  className="ml-2 font-medium text-primary underline"
                  onClick={model.loadSessions}
                  disabled={loadingSessions || !!busyAction}
                >
                  Qayta urinish
                </button>
              </p>
            )}

            <div className="space-y-2">
              {loadingSessions ? (
                <div className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> Yuklanmoqda
                </div>
              ) : sessionError && !sessions.length ? null : sessions.length === 0 ? (
                <p className="py-2 text-sm text-muted-foreground">Faol qurilmalar topilmadi.</p>
              ) : (
                <ul className="space-y-3">
                  {sessions.map((session) => (
                    <li
                      key={session.id}
                      className={
                        'flex items-center gap-3 rounded-2xl border p-3 ' +
                        (session.isCurrent ? 'border-primary/30 bg-primary/5' : 'border-border bg-background')
                      }
                    >
                      <MonitorSmartphone className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{session.device_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {session.isCurrent && (
                            <span className="block font-medium text-primary">Joriy qurilma</span>
                          )}{' '}
                          Yangilangan · {session.last_seen_at}
                        </p>
                      </div>
                      {!session.isCurrent && (
                        <button
                          type="button"
                          onClick={model.onClickSession(session)}
                          disabled={!!busyAction}
                          aria-label={`${session.device_name} sessiyasini bekor qilish`}
                          title="Sessiyani bekor qilish"
                          className="rounded-xl bg-destructive/10 p-3 text-destructive hover:bg-destructive/20 disabled:opacity-50"
                        >
                          {busyAction === session.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
      <ConfirmDialog
        open={!!model.pendingSession}
        onOpenChange={model.closePending}
        title="Sessiya o‘chirilsinmi?"
        description="Bu qurilmada hisobga qayta kirish kerak bo‘ladi."
        confirmText="O‘chirish"
        destructive
        onConfirm={model.confirmSession}
      />
      <ConfirmDialog
        open={confirmRevokeOthers}
        onOpenChange={setConfirmRevokeOthers}
        title="Boshqa qurilmalardan chiqilsinmi?"
        description="Joriy qurilmadan tashqari barcha faol sessiyalar bekor qilinadi."
        confirmText="Barchasidan chiqarish"
        destructive
        onConfirm={model.onConfirmConfirmRevokeOthers}
      />

      <SettingsList>
        <SettingsRow icon={RefreshCw} label="Sotuvchi rejimiga o'tish" onClick={model.onClickSeller} />
      </SettingsList>

      <SettingsList>
        <SettingsRow icon={LogOut} label="Chiqish" destructive onClick={model.onClickSettingsRow} />
      </SettingsList>
    </div>
  );
}
