import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getAuthErrorMessage, isSupabaseConfigured, supabase } from '@/lib/supabase/supabase';
import { signedInDestination, safeReturnTo } from '@/lib/auth/authReturnTo';

export function useAuthCallbackModel() {
  const router = useRouter();
  const exchange = useRef<ReturnType<typeof supabase.auth.exchangeCodeForSession> | null>(null);
  const [{ error, loading }, { error: setError, loading: setLoading }] = useScreenFields('AuthCallback', {
    error: '',
    loading: true,
  });

  useEffect(() => {
    let cancelled = false;

    async function finalizeAuth() {
      try {
        if (!isSupabaseConfigured || !supabase) {
          throw new Error('Supabase auth sozlanmagan.');
        }

        const params = new URLSearchParams(window.location.search);
        const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;
        const hashParams = new URLSearchParams(hash);
        const code = params.get('code') || hashParams.get('code');
        const errorCode = params.get('error') || hashParams.get('error');
        if (errorCode) {
          throw new Error('Google orqali kirish bekor qilindi yoki yakunlanmadi. Qayta urinib ko‘ring.');
        }

        if (!code) throw new Error('Google kirish kodi topilmadi.');
        const { error: exchangeError } = await (exchange.current ??= supabase.auth.exchangeCodeForSession(code));
        if (exchangeError) throw new Error('Kirish sessiyasini tiklab bo‘lmadi. Qayta urinib ko‘ring.');

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();
        if (sessionError) throw new Error('Kirish sessiyasini tekshirib bo‘lmadi. Qayta urinib ko‘ring.');
        if (!session?.user) {
          throw new Error('Sessiya tiklanmadi. Iltimos, qayta urinib ko‘ring.');
        }

        const dest = await signedInDestination(safeReturnTo());
        if (!cancelled) router.replace(dest || '/');
      } catch (err) {
        if (!cancelled) {
          setError(
            getAuthErrorMessage(err, 'Google orqali kirish muvaffaqiyatsiz yakunlandi. Qayta urinib ko‘ring.'),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    finalizeAuth();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (loading) {
    return { variant: 0 as const };
  }

  if (error) {
    return { variant: 1 as const, error, onClickLogin: () => router.replace('/login') };
  }

  return { variant: 2 as const };
}
