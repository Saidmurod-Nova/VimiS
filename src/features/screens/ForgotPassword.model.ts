import { authLink, safeReturnTo } from '@/lib/auth/authReturnTo';
import { rotateAuthUrl } from '@/lib/auth/authFlowUrl';
import { useEffect } from 'react';
import { useCaptcha } from '@/lib/hooks/useCaptcha';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { getAuthErrorMessage, isSupabaseConfigured, supabase } from '@/lib/supabase/supabase';

export function useForgotPasswordModel() {
  const returnTo = safeReturnTo();
  useEffect(() => rotateAuthUrl('id', returnTo), [returnTo]);
  const captcha = useCaptcha();
  const [
    { email, loading, sent, error },
    { email: setEmail, loading: setLoading, sent: setSent, error: setError },
  ] = useScreenFields('ForgotPassword', {
    email: '',
    loading: false,
    sent: false,
    error: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (!isSupabaseConfigured) throw new Error('Supabase konfiguratsiyasi topilmadi.');
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        captchaToken: captcha.take(),
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) throw resetError;
      setSent(true);
    } catch (err) {
      setError(
        getAuthErrorMessage(err, 'Tiklash xatini yuborib bo‘lmadi. Emailni tekshiring va qayta urinib ko‘ring.'),
      );
    } finally {
      setLoading(false);
    }
  };

  return { loginHref: authLink('/login', returnTo), captcha, email, loading, sent, error, handleSubmit, onChangeEmail: (e) => setEmail(e.target.value) };
}
