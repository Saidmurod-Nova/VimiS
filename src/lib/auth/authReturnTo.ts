import { requireSupabase } from '@/lib/supabase/supabase';

export function authLink(path: '/login' | '/register' | '/forgot-password', returnTo: string) {
  return returnTo === '/' ? path : path + '?returnTo=' + encodeURIComponent(returnTo);
}

export async function signedInDestination(path: string) {
  const destination = normalizeReturnTo(path);
  if (destination !== '/') return destination;
  const { data: { session } } = await requireSupabase().auth.getSession();
  return session ? '/' + session.user.id : '/login';
}

export function safeReturnTo() {
  if (typeof window === 'undefined') return '/';
  return normalizeReturnTo(new URLSearchParams(window.location.search).get('returnTo'));
}

export function normalizeReturnTo(raw: string | null) {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/';
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return '/';
    const decoded = decodeURIComponent(url.pathname);
    if (decoded.startsWith('//') || decoded.includes('\\')) return '/';
    if (/^\/(auth|api|login|register|forgot(?:-password)?|reset-?password|confirm|tasdiqlash-kodi)(?:\/|$)/i.test(decoded)) return '/';
    for (const key of ['access_token', 'refresh_token', 'token_hash', 'clear_access_token', 'app_id', 'app_base_url', 'functions_version', 'from_url']) {
      url.searchParams.delete(key);
    }
    return url.pathname + url.search;
  } catch {
    return '/';
  }
}
