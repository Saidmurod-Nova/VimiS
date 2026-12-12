import { requireSupabase } from '@/lib/supabase/supabase';

type SessionRow = { id: string; user_agent: string | null; last_seen_at: string; isCurrent: boolean };

function deviceName(agent: string) {
  const system = /Android|iPhone|iPad|Windows|Macintosh|Linux/i.exec(agent)?.[0] || 'Qurilma';
  const browser = /Edg\//.test(agent)
    ? 'Edge'
    : /OPR\//.test(agent)
      ? 'Opera'
      : /Firefox|FxiOS/.test(agent)
        ? 'Firefox'
        : /Chrome|CriOS/.test(agent)
          ? 'Chrome'
          : /Safari/.test(agent)
            ? 'Safari'
            : '';
  return [system, browser].filter(Boolean).join(' · ');
}

export async function listUserSessions() {
  const { data, error } = await requireSupabase().rpc('vimis_my_sessions');
  if (error)
    throw new Error(
      error.code === 'PGRST202'
        ? 'Qurilmalar ro‘yxati hali sozlanmagan. Sessiyalar migratsiyasini qo‘llang.'
        : 'Qurilmalar ro‘yxatini yuklab bo‘lmadi. Internet aloqasini tekshiring.',
    );
  const sessions = (data as SessionRow[]).map((row) => ({
    id: row.id,
    isCurrent: row.isCurrent,
    device_name: deviceName(row.user_agent || ''),
    last_seen_at: new Date(row.last_seen_at).toLocaleString('uz-UZ'),
  }));
  return { sessions };
}

export async function revokeUserSession(sessionId: string) {
  const { data, error } = await requireSupabase().rpc('vimis_revoke_my_session', { target_id: sessionId });
  if (error || !data) throw new Error('Sessiyani bekor qilib bo‘lmadi. Ro‘yxatni yangilang.');
}

export async function revokeOtherUserSessions() {
  const { error } = await requireSupabase().auth.signOut({ scope: 'others' });
  if (error) throw new Error('Boshqa qurilmalardan chiqib bo‘lmadi. Qayta urinib ko‘ring.');
}
