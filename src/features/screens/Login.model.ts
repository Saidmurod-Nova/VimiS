import { authErrorUrl, rotateAuthUrl } from '@/lib/auth/authFlowUrl';
import { useEffect } from 'react';
import { useCaptcha } from '@/lib/hooks/useCaptcha';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks/typed';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { getAuthErrorMessage } from '@/lib/supabase/supabase';
import { loginWithGoogle, loginWithPassword } from '@/lib/store/thunks/auth';
import { signedInDestination, safeReturnTo } from '@/lib/auth/authReturnTo';

export function useLoginModel(denied: boolean) {
  useEffect(() => {
    if (denied) rotateAuthUrl('error', safeReturnTo());
  }, [denied]);
  const captcha = useCaptcha();
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => !!state.requests.login);
  const [{ rawEmail, error }, { rawEmail: setEmail, error: setError }] = useScreenFields('Login', {
    rawEmail: '',
    error: denied ? 'Sizda bu hisobga kirish huquqi yo‘q. O‘z hisobingiz bilan kiring.' : '',
  });
  const email = rawEmail.trim();
  const [password, setPassword] = usePrivateField('');
  const returnTo = safeReturnTo();

  /** @type {import("react").ChangeEventHandler<HTMLInputElement>} */
  const handleEmailChange = (event) => setEmail(event.currentTarget.value);
  /** @type {import("react").ChangeEventHandler<HTMLInputElement>} */
  const handlePasswordChange = (event) => setPassword(event.currentTarget.value);

  /** @param {import("react").FormEvent<HTMLFormElement>} e */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const invalidEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (invalidEmail || !password) {
      setError(
        invalidEmail && !password
          ? 'Email manzilini to‘liq yozing va parolni kiriting.'
          : invalidEmail
            ? 'Email manzilining formati noto‘g‘ri.'
            : 'Parolni kiriting.',
      );
      return;
    }
    try {
      const status = await dispatch(loginWithPassword(email, password, captcha.take()));
      if (status)
        window.location.assign(
          status === 'unconfirmed' ? authErrorUrl('/register', returnTo) : await signedInDestination(returnTo),
        );
    } catch (err) {
      setError(getAuthErrorMessage(err, 'Kirish amalga oshmadi. Ma’lumotlarni tekshirib, qayta urinib ko‘ring.'));
    }
  };

  const handleGoogle = async () => {
    if (loading) return;
    setError('');
    try {
      await dispatch(loginWithGoogle(returnTo, 'login'));
    } catch (err) {
      console.error('Google orqali kirish amalga oshmadi.', err);
      setError(getAuthErrorMessage(err, 'Google orqali kirish amalga oshmadi. Qayta urinib ko‘ring.'));
    }
  };

  return {
    captcha,
    loading,
    rawEmail,
    error,
    password,
    returnTo,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
    handleGoogle,
  };
}
