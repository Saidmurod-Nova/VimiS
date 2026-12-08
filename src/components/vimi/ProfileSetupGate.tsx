import { requireSupabase, getAuthErrorMessage } from "@/lib/supabase";
import React, { useState } from 'react';

import { MapPin, Phone, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useBuyer } from '@/lib/BuyerContext';
import {
  formatUzbekPhone,
  isValidUzbekPhone,
  normalizeUzbekPhone,
} from '@/lib/phone';
import { PrimaryButton } from '@/components/vimi/VimiButton';
import { TextInput } from '@/components/vimi/VimiInput';
import { Label } from '@/components/ui/label';
import LocationSheet from '@/components/vimi/LocationSheet';

export default function ProfileSetupGate({ children }) {
  const { user, updateUser } = useAuth();
  const { setLocation } = useBuyer();
  const [phone, setPhone] = useState(() => formatUzbekPhone(user?.phone || ''));
  const [code,setCode] = useState("");
  const [sentTo,setSentTo] = useState("");
  const [retryAt,setRetryAt] = useState(0);
  const smsRequired = process.env.NEXT_PUBLIC_VERIFY_PHONE === "true";
  const [saving, setSaving] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [error, setError] = useState('');

  if (!user) return children;

  const hasPhone = isValidUzbekPhone(user.phone) && (!smsRequired || normalizeUzbekPhone(user.phone) === user.confirmedPhone);
  const latitude = user.selected_location?.latitude;
  const longitude = user.selected_location?.longitude;
  const hasCoordinates =
    latitude != null &&
    longitude != null &&
    String(latitude).trim() !== '' &&
    String(longitude).trim() !== '' &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude));
  const hasLocation = Boolean(
    user.selected_location?.city ||
    user.selected_location?.region ||
    user.selected_location?.geo_area_id ||
    hasCoordinates,
  );
  if (hasPhone && hasLocation) return children;

  const savePhone = async (event) => {
    event.preventDefault();
    setError('');
    if (!isValidUzbekPhone(phone)) {
      setError('Telefon raqamini +998 formatida to‘liq kiriting.');
      return;
    }
    setSaving(true);
    try {
      const number = normalizeUzbekPhone(phone);
      if (smsRequired && number !== user.confirmedPhone) {
        const auth = requireSupabase().auth;
        if (sentTo !== number) {
          const {error} = await auth.updateUser({phone:number});
          if (error) throw error;
          setSentTo(number); setRetryAt(Date.now() + 60000); setCode(""); return;
        }
        const {error} = await auth.verifyOtp({phone:number,token:code,type:"phone_change"});
        if (error) throw error;
      }
      await updateUser({ phone: number });
    } catch (saveError) {
      setError(getAuthErrorMessage(saveError, 'Telefon raqamini tasdiqlash yoki saqlash amalga oshmadi.'));
    } finally {
      setSaving(false);
    }
  };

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
        <p className="text-xs font-semibold uppercase text-primary">
          Hisob sozlamalari
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold">
          {hasPhone
            ? 'Joylashuvingizni tanlang'
            : 'Telefon raqamingizni kiriting'}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {hasPhone
            ? 'Sizga yaqin do‘konlar va yetkazib berish manzillarini ko‘rsatish uchun hududingiz kerak.'
            : 'Buyurtmalar bo‘yicha bog‘lanish uchun telefon raqamingiz kerak.'}
        </p>

        {!hasPhone ? (
          <form onSubmit={savePhone} className="mt-6 space-y-4">
            {error && (
              <p
                role="alert"
                className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              >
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
                onChange={(event) =>
                  setPhone(formatUzbekPhone(event.target.value))
                }
                maxLength={17}
                autoFocus
                required
              />
            </div>
            {sentTo === normalizeUzbekPhone(phone) && <div className="space-y-2">
              <label>SMS kodi<input className="block rounded border bg-background p-2" required inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value)} /></label>
              <button type="button" disabled={saving} onClick={async () => {
                if (Date.now() < retryAt) {setError("Keyingi kodni 60 soniyadan keyin so‘rashingiz mumkin."); return;}
                setSaving(true);
                try {
                  const {error} = await requireSupabase().auth.resend({type:"phone_change",phone:sentTo});
                  if (error) throw error;
                  setRetryAt(Date.now()+60000); setCode(""); setError("");
                } catch(e) {setError(getAuthErrorMessage(e,"SMS yuborilmadi."));} finally {setSaving(false);}
              }}>Kodni qayta yuborish</button>
            </div>}
            <PrimaryButton
              type="submit"
              className="h-12 w-full"
              disabled={saving}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? 'Saqlanmoqda...' : 'Davom etish'}
            </PrimaryButton>
          </form>
        ) : (
          <div className="mt-6 space-y-3">
            <PrimaryButton
              type="button"
              className="h-12 w-full"
              onClick={() => setLocationOpen(true)}
            >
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
