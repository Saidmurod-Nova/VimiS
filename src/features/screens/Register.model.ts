import { matchesAuthError, newFlowId, rotateAuthUrl } from '@/lib/auth/authFlowUrl';
import { useRegistrationPhone } from '@/lib/hooks/useRegistrationPhone';
import { useCaptcha } from '@/lib/hooks/useCaptcha';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks/typed';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { existingAccountMessage, getAuthErrorMessage } from '@/lib/supabase/supabase';
import { loginWithGoogle, registerAccount, resendConfirmation } from '@/lib/store/thunks/auth';
import { toast } from '@/components/ui/use-toast';
import { authLink, signedInDestination, safeReturnTo } from '@/lib/auth/authReturnTo';
import { formatUzbekPhone, isValidUzbekPhone } from '@/lib/utils/phone';

export const resendDelay = 60_000;
export const pendingKey = 'vimis:pending-signup';

export function useRegisterModel({ step }: { step?: string }) {
  const captcha = useCaptcha();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => !!state.requests.register);
  const [
    { fullName, phone, rawEmail, error, waitingForLink, resendAt, secondsLeft },
    {
      fullName: setFullName,
      phone: setPhone,
      rawEmail: setEmail,
      error: setError,
      waitingForLink: setWaitingForLink,
      resendAt: setResendAt,
      secondsLeft: setSecondsLeft,
    },
  ] = useScreenFields('Register', {
    fullName: '',
    phone: '',
    rawEmail: '',
    error: '',
    waitingForLink: false,
    resendAt: 0,
    secondsLeft: 0,
  });
  const phoneStatus = useRegistrationPhone(step ? '' : phone);
  const phoneReady = phoneStatus === 'valid' || phoneStatus === 'local';
  const email = rawEmail.trim().toLowerCase();
  const [password, setPassword] = usePrivateField('');
  const [confirmPassword, setConfirmPassword] = usePrivateField('');

  const resending = useAppSelector((state) => !!state.requests.resend);

  useEffect(() => {
    if (!step) {
      if (matchesAuthError(new URLSearchParams(window.location.search).get('error'), 'email_not_confirmed')) {
        rotateAuthUrl('error', safeReturnTo());
        setError('Hisobingizni tasdiqlash uchun qayta ro‘yxatdan o‘ting.');
      }
      return;
    }
    try {
      const pending = JSON.parse(sessionStorage.getItem(pendingKey) || 'null');
      if (pending?.step === step && typeof pending.email === 'string') {
        setEmail(pending.email);
        setFullName(pending.fullName);
        setPhone(pending.phone);
        const until = Number(sessionStorage.getItem(step)) || pending.resendAt;
        setResendAt(until);
        setSecondsLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
        setWaitingForLink(true);
        return;
      }
    } catch {
      /* Return to registration if the saved step is unavailable. */
    }
    router.replace(authLink('/register', safeReturnTo()));
  }, [step, router]);

  function startResendTimer() {
    if (step) sessionStorage.setItem(step, String(Date.now() + resendDelay));
    setResendAt(Date.now() + resendDelay);
    setSecondsLeft(60);
  }

  useEffect(() => {
    if (!resendAt) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (!remaining) setResendAt(0);
    };
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [resendAt]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Elektron pochta manzilini to‘liq kiriting.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Parollar mos kelmadi');
      return;
    }
    if (!phoneReady || !isValidUzbekPhone(phone)) {
      setError('Telefon raqamini +998 formatida to‘liq kiriting.');
      return;
    }
    try {
      const status = await dispatch(registerAccount({ email, password, fullName, phone, captchaToken: captcha.take() }));
      if (!status) return;
      if (status === 'existing') {
        sessionStorage.removeItem(pendingKey);
        setError(existingAccountMessage);
        return;
      }
      if (status === 'authenticated') {
        window.location.assign(await signedInDestination(safeReturnTo()));
      } else {
        const id = newFlowId();
        const nextStep = 'verificationspep=' + id;
        sessionStorage.setItem(
          pendingKey,
          JSON.stringify({ step: nextStep, email, fullName, phone, resendAt: Date.now() + resendDelay }),
        );
        const destination = safeReturnTo();
        router.push(
          '/register/' + nextStep + (destination === '/' ? '' : '?returnTo=' + encodeURIComponent(destination)),
        );
      }
    } catch (err) {
      setError(
        getAuthErrorMessage(
          err,
          err?.name === 'RegistrationError'
            ? err.message
            : 'Ro‘yxatdan o‘tish amalga oshmadi. Ma’lumotlarni tekshirib qayta urinib ko‘ring.',
        ),
      );
    }
  };

  const handleResend = async () => {
    if (resending || loading || Date.now() < resendAt) return;
    setError('');
    try {
      if (!(await dispatch(resendConfirmation(email, captcha.take())))) return;
      startResendTimer();
      toast({
        title: 'Qayta yuborish so‘rovi qabul qilindi',
        description: 'Xatni kiruvchi xatlar va spam jildidan qidiring.',
      });
    } catch (err) {
      if (err?.status === 429) startResendTimer();
      setError(getAuthErrorMessage(err, 'Havolani qayta yuborib bo‘lmadi. Birozdan keyin qayta urinib ko‘ring.'));
    }
  };

  const handleGoogle = async () => {
    setError('');
    try {
      await dispatch(loginWithGoogle(safeReturnTo(), 'register'));
    } catch (err) {
      setError(err?.message || 'Google orqali kirish amalga oshmadi');
    }
  };

  if (step && !waitingForLink) return { variant: 0 as const };
  if (step && waitingForLink) {
    return { variant: 1 as const, captcha, error, loading, resending, secondsLeft, email, handleResend };
  }

  return {
    variant: 2 as const,
    phoneReady,
    phoneStatus,
    captcha,
    loading,
    fullName,
    phone,
    rawEmail,
    error,
    password,
    confirmPassword,
    handleSubmit,
    handleGoogle,
    onChangeFullName: (e) => setFullName(e.target.value),
    onChangePhone: (e) => {
      const value = e.target.value;
      const digits = value.replace(/\D/g, '');
      const foreign = value.startsWith('+') && !digits.startsWith('998') && digits.length > 3;
      setPhone(foreign || digits.length > 12 ? value : formatUzbekPhone(value));
    },
    onChangeEmail: (e) => setEmail(e.target.value),
    onChangePassword: (e) => setPassword(e.target.value),
    onChangeConfirm: (e) => setConfirmPassword(e.target.value),
  };
}
