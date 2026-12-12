import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { requireSupabase, getAuthErrorMessage } from '@/lib/supabase/supabase';
import { useAuth } from '@/lib/providers/AuthContext';
import { useBuyer } from '@/lib/providers/BuyerContext';
import { formatUzbekPhone, isValidUzbekPhone, normalizeUzbekPhone } from '@/lib/utils/phone';

export function useProfileSetupGateModel({ children }) {
  const { user, updateUser } = useAuth();
  const { setLocation } = useBuyer();
  const [
    { phone, sentTo, retryAt, saving, locationOpen, error },
    {
      phone: setPhone,
      sentTo: setSentTo,
      retryAt: setRetryAt,
      saving: setSaving,
      locationOpen: setLocationOpen,
      error: setError,
    },
  ] = useScreenFields('ProfileSetupGate', {
    phone: formatUzbekPhone(user?.phone || ''),
    sentTo: '',
    retryAt: 0,
    saving: false,
    locationOpen: false,
    error: '',
  });
  const [code, setCode] = usePrivateField('');
  const smsRequired = process.env.NEXT_PUBLIC_VERIFY_PHONE === 'true';

  if (!user) return { variant: 0 as const, children };

  const hasPhone =
    isValidUzbekPhone(user.phone) && (!smsRequired || normalizeUzbekPhone(user.phone) === user.confirmedPhone);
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
  if (hasPhone && hasLocation) return { variant: 1 as const, children };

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
          const { error } = await auth.updateUser({ phone: number });
          if (error) throw error;
          setSentTo(number);
          setRetryAt(Date.now() + 60000);
          setCode('');
          return;
        }
        const { error } = await auth.verifyOtp({ phone: number, token: code, type: 'phone_change' });
        if (error) throw error;
      }
      await updateUser({ phone: number });
    } catch (saveError) {
      setError(getAuthErrorMessage(saveError, 'Telefon raqamini tasdiqlash yoki saqlash amalga oshmadi.'));
    } finally {
      setSaving(false);
    }
  };

  return {
    variant: 2 as const,
    phone,
    sentTo,
    saving,
    locationOpen,
    error,
    setLocationOpen,
    code,
    hasPhone,
    savePhone,
    onChangeSetupPhone: (event) => setPhone(formatUzbekPhone(event.target.value)),
    onChangeCode: (e) => setCode(e.target.value),
    onClickSetError: async () => {
      if (Date.now() < retryAt) {
        setError('Keyingi kodni 60 soniyadan keyin so‘rashingiz mumkin.');
        return;
      }
      setSaving(true);
      try {
        const { error } = await requireSupabase().auth.resend({ type: 'phone_change', phone: sentTo });
        if (error) throw error;
        setRetryAt(Date.now() + 60000);
        setCode('');
        setError('');
      } catch (e) {
        setError(getAuthErrorMessage(e, 'SMS yuborilmadi.'));
      } finally {
        setSaving(false);
      }
    },
    onClickSetLocationOpen: () => setLocationOpen(true),
  };
}
