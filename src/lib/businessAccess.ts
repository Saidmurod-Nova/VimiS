import { requireSupabase } from './supabase';

export interface BusinessAccess {
  business_id: string;
  business_name: string;
  configured: boolean;
  unlocked: boolean;
}

export async function listBusinessAccess(): Promise<BusinessAccess[]> {
  const { data, error } = await requireSupabase().rpc('vimis_my_access');
  if (error) throw new Error(error.message);
  return data || [];
}

export async function changeBusinessAccess(business: string, action: 'save' | 'unlock' | 'lock' | 'copy', login = '', password = '', source = '') {
  const { data, error } = await requireSupabase().rpc('vimis_business_access', {
    p_business: business, p_action: action, p_login: login, p_password: password, p_source: source,
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error('Login yoki parol noto‘g‘ri. Beshta xato urinishdan so‘ng 10 daqiqa kuting.');
}
