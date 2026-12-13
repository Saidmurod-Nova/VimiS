import { requireSupabase } from '@/lib/supabase/supabase';

export interface BusinessAccess {
  business_id: string;
  business_name: string;
  configured: boolean;
  unlocked: boolean;
  expiresAt: number;
}

const duration = 30 * 60 * 1000;

// Compatibility with the previous RPC during rollout. Never grant access
// without the server's unlocked flag, even when a tab has a local deadline.
export function legacyDeadline(user: string, business: string, save = false) {
  const key = 'vimis:business-until:' + user + ':' + business;
  try {
    if (save) sessionStorage.setItem(key, String(Date.now() + duration));
    return Number(sessionStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

export async function listBusinessAccess(user: string): Promise<BusinessAccess[]> {
  const started = Date.now();
  const { data, error } = await requireSupabase().rpc('vimis_my_access');
  if (error) throw new Error(error.message);
  return (data || []).map((row: Omit<BusinessAccess, 'expiresAt'> & { remaining_ms?: number }) => {
    const expiresAt = row.remaining_ms === undefined
      ? legacyDeadline(user, row.business_id)
      : started + Math.min(duration, row.remaining_ms);
    return { ...row, expiresAt: row.unlocked ? expiresAt : 0 };
  });
}

export async function changeBusinessAccess(
  business: string,
  action: 'save' | 'unlock' | 'copy',
  login = '',
  password = '',
  source = '',
) {
  if (action === 'unlock') {
    const { data, error } = await requireSupabase().rpc('vimis_unlock_reason', {
      bid: business,
      login_name: login,
      pass: password,
    });
    if (error || data !== 'ok') throw new Error(error?.message || data || 'Kirish tasdiqlanmadi.');
    return;
  }
  const { data, error } = await requireSupabase().rpc('vimis_business_access', {
    p_business: business,
    p_action: action,
    p_login: login,
    p_password: password,
    p_source: source,
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error('Login yoki parol noto‘g‘ri. Beshta xato urinishdan so‘ng 10 daqiqa kuting.');
}
