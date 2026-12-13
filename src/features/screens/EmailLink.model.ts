import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useEffect, useRef } from 'react';
import { requireSupabase } from '@/lib/supabase/supabase';

export function useEmailLinkModel({ type }: { type: 'signup' | 'recovery' }) {
  const request = useRef<Promise<string> | null>(null);
  const recovery = useRef('');
  const [{ ready, failed }, { ready: setReady, failed: setFailed }] = useScreenFields('EmailLink', {
    ready: false,
    failed: false,
  });
  useEffect(() => {
    let active = true;
    if (!request.current) {
      const hash = new URLSearchParams(window.location.hash.slice(1)).get('token_hash');
      window.history.replaceState(window.history.state, '', window.location.pathname);
      if (type === 'recovery') {
        // Opening or previewing the email must not consume the one-time proof.
        recovery.current ||= hash ?? '';
        if (recovery.current) setReady(true);
        else setFailed(true);
        return;
      }
      request.current = (async () => {
        if (!hash) throw new Error();
        const { data, error } = await requireSupabase().auth.verifyOtp({ type, token_hash: hash });
        if (error || !data.session || !data.user?.email) throw new Error();
        return '/' + data.user.id;
      })();
    }
    request.current
      .then((address) => {
        if (!active) return;
        window.location.replace(address);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [type]);

  if (type === 'recovery' && ready) return { variant: 0 as const, recovery };
  return { variant: 1 as const, type, failed };
}
