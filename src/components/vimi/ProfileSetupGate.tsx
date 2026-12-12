import { useProfileSetupGateModel } from '@/features/components/vimi/ProfileSetupGate.model';

import { MapPin, Phone, Loader2 } from 'lucide-react';
import { normalizeUzbekPhone } from '@/lib/utils/phone';
import { PrimaryButton } from '@/components/vimi/VimiButton';
import { TextInput } from '@/components/vimi/VimiInput';
import { Label } from '@/components/ui/label';
import LocationSheet from '@/components/vimi/LocationSheet';

export default function ProfileSetupGate(inputProps: Parameters<typeof useProfileSetupGateModel>[0]) {
  const model = useProfileSetupGateModel(inputProps);
  if (model.variant === 0) {
    const { children } = model;
    return children;
  }
  if (model.variant === 1) {
    const { children } = model;
    return children;
  }
  const { phone, sentTo, saving, locationOpen, error, setLocationOpen, code, hasPhone, savePhone } = model;
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <section className="w-full max-w-md animate-slide-up rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {hasPhone ? (
            <MapPin className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Phone className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <p className="text-xs font-semibold uppercase text-primary">Hisob sozlamalari</p>
        <h1 className="mt-2 font-display text-2xl font-bold">
          {hasPhone ? 'Joylashuvingizni tanlang' : 'Telefon raqamingizni kiriting'}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {hasPhone
            ? 'Sizga yaqin do‘konlar va yetkazib berish manzillarini ko‘rsatish uchun hududingiz kerak.'
            : 'Buyurtmalar bo‘yicha bog‘lanish uchun telefon raqamingiz kerak.'}
        </p>

        {!hasPhone ? (
          <form onSubmit={savePhone} className="mt-6 space-y-4">
            {error && (
              <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="setup-phone">Telefon raqami</Label>
              <TextInput
                id="setup-phone"
                icon={Phone}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+998 90 123 45 67"
                value={phone}
                onChange={model.onChangeSetupPhone}
                maxLength={17}
                autoFocus
                required
              />
            </div>
            {sentTo === normalizeUzbekPhone(phone) && (
              <div className="space-y-2">
                <label>
                  SMS kodi
                  <input
                    className="block rounded border bg-background p-2"
                    required
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={model.onChangeCode}
                  />
                </label>
                <button type="button" disabled={saving} onClick={model.onClickSetError}>
                  Kodni qayta yuborish
                </button>
              </div>
            )}
            <PrimaryButton type="submit" className="h-12 w-full" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? 'Saqlanmoqda...' : 'Davom etish'}
            </PrimaryButton>
          </form>
        ) : (
          <div className="mt-6 space-y-3">
            <PrimaryButton type="button" className="h-12 w-full" onClick={model.onClickSetLocationOpen}>
              <MapPin className="h-4 w-4" />
              Joylashuvni aniqlash yoki tanlash
            </PrimaryButton>
            <p className="text-center text-xs text-muted-foreground">
              Joylashuv faqat siz tasdiqlaganidan keyin saqlanadi.
            </p>
          </div>
        )}
      </section>
      <LocationSheet open={locationOpen} onOpenChange={setLocationOpen} />
    </main>
  );
}
