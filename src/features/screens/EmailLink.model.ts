import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useEffect, useRef } from 'react';
import { requireSupabase } from '@/lib/supabase/supabase';

export function useEmailLinkModel({ type }: { type: 'signup' | 'recovery' }) {
  const request = useRef<Promise<string> | null>(null);
  const [{ email, failed }, { email: setEmail, failed: setFailed }] = useScreenFields('EmailLink', {
    email: '',
    failed: false,
  });
  useEffect(() => {
    let active = true;
    if (!request.current) {
      const hash = new URLSearchParams(window.location.hash.slice(1)).get('token_hash');
      window.history.replaceState(window.history.state, '', window.location.pathname);
      request.current = (async () => {
        if (!hash) throw new Error();
        const { data, error } = await requireSupabase().auth.verifyOtp({ type, token_hash: hash });
        if (error || !data.session || !data.user?.email) throw new Error();
        return type === 'signup' ? '/' + data.user.id : data.user.email;
      })();
    }
    request.current
      .then((address) => {
        if (!active) return;
        if (type === 'signup') window.location.replace(address);
        else setEmail(address);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [type]);

  if (type === 'recovery' && email) return { variant: 0 as const, email };
  return { variant: 1 as const, type, failed };
}
