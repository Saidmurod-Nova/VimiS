export const storageKey = 'vimis-memory-v1';

export const sessionChanges = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('vimis-session-change') : null;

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
  async function restore() {
    try {
      localStorage.removeItem('sb-' + new URL(base).hostname.split('.')[0] + '-auth-token');
    } catch {}
    const response = await sessionRequest('restore');
    if (!response.ok) return;
    const session = await response.json();
    if (session) memory.set(storageKey, JSON.stringify(session));
  }
  return {
    async getItem(key: string) {
      if (key.endsWith('-code-verifier')) return sessionStorage.getItem(key);
      if (key === storageKey) await (bootstrap ??= restore());
      return memory.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (key.endsWith('-code-verifier')) sessionStorage.setItem(key, value);
      else memory.set(key, value);
    },
    removeItem(key: string) {
      if (key.endsWith('-code-verifier')) sessionStorage.removeItem(key);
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
