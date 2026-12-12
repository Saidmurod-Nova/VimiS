import { useBusinessCreateModel, steps } from '@/features/screens/seller/BusinessCreate.model';
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import CategorySelect from '@/components/vimi/CategorySelect';
import GeoSelect from '@/components/vimi/GeoSelect';
import LogoUpload from '@/components/vimi/LogoUpload';
import dynamic from 'next/dynamic';
import { TextInput } from '@/components/vimi/VimiInput';
import { PrimaryButton, SecondaryButton } from '@/components/vimi/VimiButton';
const MapPicker = dynamic(() => import('@/components/vimi/MapPicker'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[280px] items-center justify-center rounded-2xl border border-border bg-muted/40 text-sm text-muted-foreground sm:h-[340px]">
      Xaritani yuklash...
    </div>
  ),
});

export default function BusinessCreate() {
  const model = useBusinessCreateModel();
  const { user, editLocation, step, editPhone, loading, error, values, goNext, goBack, submit } = model;
  return (
    <div className="mx-auto max-w-3xl animate-fade-in space-y-6">
      <PageHeader
        title="Biznes yaratish"
        subtitle="Shaxsiy hisobingizdan biznes oching va boshqaring."
        backTo="/business"
        action={null}
        className=""
      />

      <ol aria-label="Biznes yaratish bosqichlari" className="grid grid-cols-4 gap-2">
        {steps.map((label, index) => {
          const current = index === step;
          const complete = index < step;
          return (
            <li key={label} aria-current={current ? 'step' : undefined} className="min-w-0">
              <div className={`h-1.5 rounded-full ${complete || current ? 'bg-primary' : 'bg-secondary'}`} />
              <p
                className={`mt-2 truncate text-[11px] font-medium sm:text-xs ${current ? 'text-foreground' : 'text-muted-foreground'}`}
              >
                <span className="mr-1">
                  {complete ? <Check className="inline h-3 w-3" aria-hidden="true" /> : `${index + 1}.`}
                </span>
                {label}
              </p>
            </li>
          );
        })}
      </ol>

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
        {step === 0 && (
          <section aria-labelledby="business-step-basic" className="space-y-5">
            <div>
              <h2 id="business-step-basic" className="font-display text-lg font-semibold">
                Biznes haqida
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Savdo maydonida ko‘rinadigan asosiy ma’lumotlar.
              </p>
            </div>
            <div className="space-y-2">
              <label htmlFor="business-name" className="text-sm font-medium">
                Biznes nomi <span aria-hidden="true">*</span>
              </label>
              <TextInput
                icon={null}
                className=""
                inputClassName=""
                id="business-name"
                value={values.name}
                onChange={model.onChangeBusinessName}
                placeholder="Masalan: Samarqand hunarmandlari"
                maxLength={120}
                autoComplete="organization"
                autoFocus
                required
              />
              <p className="text-right text-xs text-muted-foreground">{values.name.length}/120</p>
            </div>
            <label className="block text-sm">
              Shaxsiy biznes logini
              <input
                className="mt-1 block w-full rounded-lg border bg-background p-3"
                autoComplete="username"
                placeholder="Biznes uchun login tanlang"
                value={values.login}
                onChange={model.onChangeValuesLogin}
              />
            </label>
            <label className="block text-sm">
              Biznes paroli
              <input
                className="mt-1 block w-full rounded-lg border bg-background p-3"
                type="password"
                placeholder="Biznes uchun parol yarating"
                autoComplete="new-password"
                value={values.password}
                onChange={model.onChangeValuesPassword}
              />
            </label>
            <CategorySelect value={values.categoryId} onChange={model.onChangeValuesCategoryId} />
            <div className="space-y-2">
              <label htmlFor="business-description" className="text-sm font-medium">
                Tavsif <span className="text-muted-foreground">(ixtiyoriy)</span>
              </label>
              <textarea
                id="business-description"
                value={values.description}
                onChange={model.onChangeBusinessDescription}
                placeholder="Biznesingiz va takliflaringiz haqida qisqacha"
                maxLength={1200}
                rows={4}
                className="w-full resize-y rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <p className="text-right text-xs text-muted-foreground">{values.description.length}/1200</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">
                Biznes logosi <span className="text-muted-foreground">(ixtiyoriy)</span>
              </p>
              <LogoUpload value={values.logoUrl} onChange={model.onChangeValuesLogoUrl} className="" />
            </div>
          </section>
        )}

        {step === 1 && (
          <section aria-labelledby="business-step-contact" className="space-y-5">
            <div>
              <h2 id="business-step-contact" className="font-display text-lg font-semibold">
                Aloqa ma’lumotlari
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">Bu ma’lumot asosiy filial uchun saqlanadi.</p>
            </div>
            <div className="space-y-2">
              <label htmlFor="business-phone" className="text-sm font-medium">
                Biznes telefoni <span className="text-muted-foreground">(ixtiyoriy)</span>
              </label>
              <TextInput
                icon={null}
                className=""
                inputClassName=""
                onEdit={model.onEditBusinessPhone}
                readOnly={!!user?.phone && !editPhone}
                id="business-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={values.phone}
                onChange={model.onChangeBusinessPhone}
                placeholder="+998 90 123 45 67"
                maxLength={40}
              />
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={values.hoursEnabled} onChange={model.onChangeValuesHoursEnabled} />{' '}
              Kundalik ish vaqtini belgilash
            </label>
            {values.hoursEnabled && (
              <div className="flex flex-wrap gap-4">
                <label>
                  Ochilish{' '}
                  <input type="time" required value={values.opensAt} onChange={model.onChangeValuesOpensAt} />
                </label>
                <label>
                  Yopilish{' '}
                  <input type="time" required value={values.closesAt} onChange={model.onChangeValuesClosesAt} />
                </label>
              </div>
            )}
          </section>
        )}

        {step === 2 && (
          <section aria-labelledby="business-step-location" className="space-y-5">
            <div>
              <h2 id="business-step-location" className="font-display text-lg font-semibold">
                Asosiy filial joylashuvi
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Birinchi filial biznes bilan birga yaratiladi. Keyin boshqa filiallarni qo‘shishingiz mumkin.
              </p>
            </div>
            {!editLocation ? (
              <div>
                {[values.address, values.geo?.city].filter(Boolean).join(', ')}{' '}
                <button type="button" className="text-primary" onClick={model.onClickSetEditLocation}>
                  O‘zgartirish
                </button>
              </div>
            ) : (
              <>
                <GeoSelect initialLocation={values.geo} onChange={model.onChangeGeo} />
                <div className="space-y-2">
                  <label htmlFor="business-address" className="text-sm font-medium">
                    Ko‘cha va uy manzili <span className="text-muted-foreground">(ixtiyoriy)</span>
                  </label>
                  <TextInput
                    icon={null}
                    className=""
                    inputClassName=""
                    id="business-address"
                    value={values.address}
                    onChange={model.onChangeBusinessAddress}
                    placeholder="Ko‘cha, uy, mo‘ljal"
                    maxLength={240}
                    autoComplete="street-address"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    Filial xaritadagi nuqtasi <span aria-hidden="true">*</span>
                  </p>
                  <MapPicker
                    onDetected={model.onDetectedValuesCoordinates}
                    value={values.coordinates}
                    onChange={model.onChangeValuesCoordinates}
                  />
                  <p className="text-xs text-muted-foreground">
                    Xaritadagi nuqtani bosing yoki joylashuvingizni aniqlang.
                  </p>
                </div>
              </>
            )}
          </section>
        )}

        {step === 3 && (
          <section aria-labelledby="business-step-review" className="space-y-5">
            <div>
              <h2 id="business-step-review" className="font-display text-lg font-semibold">
                Tekshirish
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Biznesni yaratishdan oldin ma’lumotlarni tekshiring.
              </p>
            </div>
            <dl className="divide-y divide-border rounded-xl border border-border">
              <ReviewRow label="Biznes nomi" value={values.name} />
              <ReviewRow label="Kategoriya" value={values.categoryName} />
              <ReviewRow label="Tavsif" value={values.description || 'Kiritilmagan'} />
              <ReviewRow label="Telefon" value={values.phone || 'Kiritilmagan'} />
              <ReviewRow
                label="Ish vaqti"
                value={values.hoursEnabled ? values.opensAt + ' — ' + values.closesAt : '24/7'}
              />
              <ReviewRow
                label="Joylashuv"
                value={[values.geo?.city, values.geo?.region, values.geo?.country].filter(Boolean).join(', ')}
              />
              <ReviewRow label="Manzil" value={values.address || 'Kiritilmagan'} />
              <ReviewRow label="Logo" value={values.logoUrl ? 'Yuklangan' : 'Kiritilmagan'} />
            </dl>
          </section>
        )}

        {error && (
          <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
          <SecondaryButton type="button" className="h-11" onClick={goBack} disabled={step === 0 || loading}>
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Orqaga
          </SecondaryButton>
          {step < steps.length - 1 ? (
            <PrimaryButton type="button" className="h-11" onClick={goNext}>
              Davom etish
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </PrimaryButton>
          ) : (
            <PrimaryButton type="submit" className="h-11" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  Yaratilmoqda...
                </>
              ) : (
                'Biznesni yaratish'
              )}
            </PrimaryButton>
          )}
        </div>
      </form>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="grid gap-1 px-4 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm">{value}</dd>
    </div>
  );
}
