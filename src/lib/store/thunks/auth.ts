import { requireSupabase } from '@/lib/supabase/supabase';
import { signInWithGoogleSupabase } from '@/lib/supabase/supabaseOAuth';
import { normalizeUzbekPhone } from '@/lib/utils/phone';
import { runRequest } from './runRequest';

export function loginWithPassword(email: string, password: string, captchaToken?: string) {
  return runRequest('login', async () => {
    const { error } = await requireSupabase().auth.signInWithPassword({ email, password, options: { captchaToken } });
    if (error?.code === 'email_not_confirmed') return 'unconfirmed' as const;
    if (error) throw error;
    return 'authenticated' as const;
  });
}

export function loginWithGoogle(destination: string, page: 'login' | 'register') {
  return runRequest(page, () => signInWithGoogleSupabase(destination));
}

class RegistrationError extends Error {
  name = 'RegistrationError';
}

export function registerAccount(input: { email: string; password: string; fullName: string; phone: string; captchaToken?: string }) {
  return runRequest('register', async () => {
    const client = requireSupabase();
    const { email, password, fullName } = input;
    const phone = normalizeUzbekPhone(input.phone);
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { captchaToken: input.captchaToken, data: { full_name: fullName, phone } },
    });
    if (error) throw error;
    if (!data.user) throw new RegistrationError('Ro‘yxatdan o‘tish tasdiqlanmadi. Qayta urinib ko‘ring.');
    if (data.session) {
      const { error: profileError } = await client
        .from('profiles')
        .update({ full_name: fullName.trim(), phone })
        .eq('id', data.user.id);
      if (profileError) throw profileError;
      return 'authenticated' as const;
    }
    if (data.user.identities?.length === 0 || data.user.email_confirmed_at) return 'existing' as const;
    if (!data.user.confirmation_sent_at)
      throw new RegistrationError(
        'Supabase xat yuborilganini tasdiqlamadi. Avval hisob ochgan bo‘lsangiz, kirish sahifasiga o‘ting.',
      );
    return 'pending' as const;
  });
}

export function resendConfirmation(email: string, captchaToken?: string) {
  return runRequest('resend', async () => {
    const { error } = await requireSupabase().auth.resend({ type: 'signup', email, options: { captchaToken } });
    if (error) throw error;
    return true;
  });
}
