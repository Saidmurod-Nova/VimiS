import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { getAuthErrorMessage, isSupabaseConfigured, supabase } from '@/lib/supabase/supabase';

export function useResetPasswordModel({ email }: { email: string }) {
  const [newPassword, setNewPassword] = usePrivateField('');
  const [confirmPassword, setConfirmPassword] = usePrivateField('');
  const [{ error, loading }, { error: setError, loading: setLoading }] = useScreenFields('ResetPassword', {
    error: '',
    loading: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Parollar mos kelmadi.');
      return;
    }
    setLoading(true);
    try {
      if (!isSupabaseConfigured) throw new Error('Supabase konfiguratsiyasi topilmadi.');
      const { data } = await supabase.auth.getUser();
      if (data.user?.email?.toLowerCase() !== email.toLowerCase()) {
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
