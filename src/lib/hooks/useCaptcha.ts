import { useRef } from 'react';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';

export const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

export function useCaptcha() {
  const token = useRef('');
  const [state, set] = useScreenFields('Turnstile', { ready: false, failed: false, version: 0 });
  function clear() {
    token.current = '';
    set.ready(false);
  }
  function reset() {
    clear();
    set.failed(false);
    set.version(n => n + 1);
  }
  return {
    ...state,
    ready: !siteKey || state.ready,
    reset,
    clear,
    success(value: string) {
      token.current = value;
      set.failed(false);
      set.ready(true);
    },
    fail() {
      clear();
      set.failed(true);
    },
    // Each proof can be sent only once. Keep it out of Redux and persistent storage.
    take() {
      if (!siteKey) return undefined;
      const value = token.current;
      if (!value) throw new Error('Xavfsizlik tekshiruvini yakunlang.');
      reset();
      return value;
    },
  };
}
