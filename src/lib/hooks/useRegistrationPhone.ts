import { useEffect } from 'react';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';

type Verdict = 'valid' | 'invalid' | 'local';

export function useRegistrationPhone(value: string) {
  const phone = value.replace(/\s/g, '');
  const [{ last }, { last: setLast }] = useScreenFields('RegistrationPhone', {
    last: null as { phone: string; status: Verdict } | null,
  });
  const complete = /^\+998\d{9}$/.test(phone);
  useEffect(() => {
    if (!complete) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      let status: Verdict = 'local';
      try {
        const response = await fetch('/api/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Vimis-Session': '1' },
          body: JSON.stringify({ action: 'check_phone', body: { phone } }),
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(7000)]),
        });
        const data = response.ok && await response.json();
        if (data.status === 'valid' || data.status === 'invalid') status = data.status;
      } catch {
        // Signup repeats server validation even if the preview is unavailable.
      }
      if (!controller.signal.aborted) setLast({ phone, status });
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [complete, phone, setLast]);
  if (!complete) return phone && !/^\+998\d{0,8}$/.test(phone) ? 'invalid' : 'idle';
  return last?.phone === phone ? last.status : 'checking';
}
