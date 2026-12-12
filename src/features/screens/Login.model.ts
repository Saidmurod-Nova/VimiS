import { useAppSelector, useAppDispatch } from '@/lib/store/hooks/typed';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { getAuthErrorMessage } from '@/lib/supabase/supabase';
import { loginWithGoogle, loginWithPassword } from '@/lib/store/thunks/auth';
import { safeReturnTo } from '@/lib/auth/authReturnTo';

export function useLoginModel() {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => !!state.requests.login);
  const [{ rawEmail, error }, { rawEmail: setEmail, error: setError }] = useScreenFields('Login', {
    rawEmail: '',
    error: '',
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
      const status = await dispatch(loginWithPassword(email, password));
      if (status)
        window.location.assign(status === 'unconfirmed' ? '/register?error=email_not_confirmed' : returnTo);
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
