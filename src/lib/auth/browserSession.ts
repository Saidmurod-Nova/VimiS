import type { SupabaseClient } from '@supabase/supabase-js';

export const storageKey = 'vimis-session-v1';

function readAccessToken() {
  try {
    return localStorage.getItem('accesToken');
  } catch {
    return null;
  }
}

// A URL hint only. Never grant access or display profile details from decoded claims.
export function dashboardHint() {
  try {
    const payload = readAccessToken()?.split('.')[1];
    if (!payload) return null;
    const { sub } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof sub === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(sub)
      ? '/' + sub
      : null;
  } catch {
    return null;
  }
}

// Only reuse the user returned by the server-backed, in-memory SDK session.
export async function getUser(client: SupabaseClient) {
  const {
    data: { session },
    error,
  } = await client.auth.getSession();
  if (error || !session) return { data: { user: null }, error };
  if (readAccessToken() === session.access_token) return { data: { user: session.user }, error: null };
  return client.auth.getUser();
}

export const sessionChanges =
  typeof window !== 'undefined' && 'BroadcastChannel' in window
    ? new BroadcastChannel('vimis-session-change')
    : null;

async function sessionRequest(action: string, body?: unknown) {
  const send = () =>
    fetch('/api/session', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-Vimis-Session': '1' },
      body: JSON.stringify({ action, body }),
    });
  const response = await (navigator.locks ? navigator.locks.request('vimis-cookie', send) : send());
  if (response.ok && action !== 'refresh_token' && action !== 'restore' && 'BroadcastChannel' in window) {
    if (action === 'clear' || (await response.clone().json())?.access_token) {
      sessionChanges?.postMessage('changed');
    }
  }
  return response;
}

export async function clearSessionCookie() {
  const response = await sessionRequest('clear');
  if (!response.ok) throw new Error('Sessiyani yopib bo‘lmadi.');
}

export function browserStorage(base: string) {
  const memory = new Map<string, string>();
  let bootstrap: Promise<void> | undefined;
  // Only the server or the running SDK can populate the live session.
  // Never trust a browser-edited access token, user ID or role on startup.
  function saveSession(value: string | null) {
    if (value) memory.set(storageKey, value);
    else memory.delete(storageKey);
    try {
      if (!value) {
        localStorage.removeItem('accesToken');
        return;
      }
      const { access_token } = JSON.parse(value);
      if (access_token) localStorage.setItem('accesToken', access_token);
    } catch {
      // Keep the running session usable if storage is unavailable.
    }
  }

  async function restore() {
    try {
      localStorage.removeItem(storageKey); // Remove the legacy full profile cache.
      localStorage.removeItem('sb-' + new URL(base).hostname.split('.')[0] + '-auth-token');
    } catch {}
    const response = await sessionRequest('restore');
    const session = response.ok ? await response.json() : null;
    saveSession(session ? JSON.stringify(session) : null);
  }
  return {
    async getItem(key: string) {
      if (key.endsWith('-code-verifier')) return sessionStorage.getItem(key);
      if (key === storageKey) await (bootstrap ??= restore());
      return memory.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (key.endsWith('-code-verifier')) sessionStorage.setItem(key, value);
      else if (key === storageKey) saveSession(value);
      else memory.set(key, value);
    },
    removeItem(key: string) {
      if (key.endsWith('-code-verifier')) sessionStorage.removeItem(key);
      else if (key === storageKey) saveSession(null);
      else memory.delete(key);
    },
  };
}

export const sessionFetch: typeof fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : String(input), location.origin);
  if (
    url.origin === new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin &&
    url.pathname.startsWith('/auth/v1/') &&
    init?.method === 'POST'
  ) {
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : {};
    if (url.pathname === '/auth/v1/token') return sessionRequest(url.searchParams.get('grant_type') || '', body);
    if (url.pathname === '/auth/v1/signup') return sessionRequest('signup', body);
    if (url.pathname === '/auth/v1/verify') return sessionRequest('verify', body);
    if (url.pathname === '/auth/v1/logout' && url.searchParams.get('scope') !== 'others') {
      const response = await fetch(input, init);
      if (response.ok || [401, 403, 404].includes(response.status)) await clearSessionCookie();
      return response;
    }
  }
  return fetch(input, init);
};
