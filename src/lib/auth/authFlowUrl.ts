// Display identifiers only. Authentication still requires the original Supabase proof.
export function newFlowId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}

export function authErrorUrl(path: '/login' | '/register', returnTo = '/') {
  const params = new URLSearchParams({ error: newFlowId() });
  if (returnTo !== '/') params.set('returnTo', returnTo);
  return path + '?' + params;
}

// Each destination has one redirect warning. Keep previously issued links working.
export function matchesAuthError(value: unknown, legacy: 'access_denied' | 'email_not_confirmed') {
  return typeof value === 'string' && (value === legacy || /^[a-f0-9]{32}$/.test(value));
}

export function rotateAuthUrl(field: 'id' | 'error' = 'id', returnTo?: string) {
  const params = new URLSearchParams({ [field]: newFlowId() });
  if (returnTo && returnTo !== '/') params.set('returnTo', returnTo);
  window.history.replaceState(null, '', window.location.pathname + '?' + params);
}
