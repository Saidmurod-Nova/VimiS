import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseMode = true;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseKey && !supabaseUrl.includes('YOUR_PROJECT_REF') && !supabaseKey.startsWith('YOUR_')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;



export function getAuthErrorMessage(error, fallback = 'Xatolik yuz berdi.') {
  if (!error) return fallback;
  const message = typeof error === 'string' ? error : error.message || error.code || '';
  const normalized = String(message).toLowerCase();
  if (error.status === 429 || error.code === 'over_email_send_rate_limit') return 'Xat yuborish limiti tugadi. Biroz kutib, qayta urinib ko‘ring.';
  if (normalized.includes('error sending confirmation email') || normalized.includes('error sending confirmation mail')) {
    return 'Tasdiqlash xatini yuborib bo‘lmadi. Administrator Supabase Auth jurnalidagi xatoni tekshirishi kerak.';
  }
  if (normalized.includes('invalid login credentials') || normalized.includes('invalid_credentials')) return 'Email yoki parol noto‘g‘ri.';
  if (normalized.includes('email not confirmed')) return 'Email manzilingizni tasdiqlang.';
  if (normalized.includes('already registered') || normalized.includes('user_already_exists')) return 'Bu email bilan hisob avval ro‘yxatdan o‘tgan.';
  if (normalized.includes('password should be') || normalized.includes('weak_password')) return 'Parol xavfsizlik talablariga javob bermaydi.';
  if (normalized.includes('otp') || normalized.includes('token has expired') || normalized.includes('invalid token')) return 'Tasdiqlash havolasi yoki kodi yaroqsiz yoki muddati tugagan.';
  if (normalized.includes('rate limit') || normalized.includes('too many requests')) return 'Urinishlar soni oshib ketdi. Birozdan keyin qayta urinib ko‘ring.';
  if (normalized.includes('fetch') || normalized.includes('network')) return 'Tarmoq bilan bog‘lanib bo‘lmadi. Internet aloqasini tekshiring.';
  return fallback;
}

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase sozlanmagan. .env.local faylida NEXT_PUBLIC_SUPABASE_URL va NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY qiymatlarini kiriting.');
  }
  return supabase;
}
