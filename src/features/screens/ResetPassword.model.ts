import { useRef, type MutableRefObject } from 'react';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { getAuthErrorMessage, isSupabaseConfigured, supabase } from '@/lib/supabase/supabase';

export function useResetPasswordModel({ recovery }: { recovery: MutableRefObject<string> }) {
  const verifiedUser = useRef('');
  const submitting = useRef(false);
  const [newPassword, setNewPassword] = usePrivateField('');
  const [confirmPassword, setConfirmPassword] = usePrivateField('');
  const [{ error, loading }, { error: setError, loading: setLoading }] = useScreenFields('ResetPassword', {
    error: '',
    loading: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting.current) return;
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Parollar mos kelmadi.');
      return;
    }
    submitting.current = true;
    setLoading(true);
    try {
      if (!isSupabaseConfigured) throw new Error('Supabase konfiguratsiyasi topilmadi.');
      // A rejected password can be corrected without redeeming the link twice.
      if (!verifiedUser.current) {
        const result = await supabase.auth.verifyOtp({ type: 'recovery', token_hash: recovery.current });
        if (result.error?.code === 'otp_expired') {
          setError('Havola ishlatilgan yoki eskirgan. Eng oxirgi xatdagi havolani oching.');
          return;
        }
        if (result.error) throw result.error;
        if (!result.data.session || !result.data.user?.id) throw new Error('Sessiya tasdiqlanmadi.');
        verifiedUser.current = result.data.user.id;
        recovery.current = '';
      }
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      if (data.user?.id !== verifiedUser.current) {
        setError('Yangi tiklash havolasini so‘rang.');
        return;
      }
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) throw updateError;
      await supabase.auth.signOut();
      window.location.assign('/login');
    } catch (err) {
      setError(
        getAuthErrorMessage(err, 'Parol yangilanmadi. Tiklash havolasini tekshirib, qayta urinib ko‘ring.'),
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return {
    newPassword,
    confirmPassword,
    error,
    loading,
    handleSubmit,
    onChangePassword: (e) => setNewPassword(e.target.value),
    onChangeConfirm: (e) => setConfirmPassword(e.target.value),
  };
}
