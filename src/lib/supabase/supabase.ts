import {browserStorage, storageKey, sessionFetch} from '@/lib/auth/browserSession';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseMode = true;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseKey && !supabaseUrl.includes('YOUR_PROJECT_REF') && !supabaseKey.startsWith('YOUR_')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      global: typeof window !== 'undefined' ? {fetch:sessionFetch} : {},
      auth: {
        storageKey, flowType:'pkce',
        storage: typeof window !== 'undefined' ? browserStorage(supabaseUrl) : undefined,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;



export const existingAccountMessage = 'Bu email bilan hisob allaqachon yaratilgan. Parolingiz yoki Google orqali kiring.';

export function getAuthErrorMessage(error, fallback = 'Xatolik yuz berdi.') {
  if (!error) return fallback;
  const message = typeof error === 'string' ? error : error.message || error.code || '';
  const normalized = String(message).toLowerCase();
  const details: Record<string, string> = {
    captcha_failed: 'Xavfsizlik tekshiruvi amalga oshmadi. Qayta urinib ko‘ring.',
    email_exists: existingAccountMessage,
    user_already_exists: existingAccountMessage,
    invalid_mailbox: 'Bu email manziliga xat yetkazib bo‘lmaydi. Manzilni tekshiring yoki boshqa email kiriting.',
    mailbox_full: 'Pochta qutingiz to‘lgan. Joy bo‘shating yoki boshqa email kiriting.',
    invalid_uz_phone: 'Telefon raqami noto‘g‘ri. +998 dan keyingi kod va raqamni tekshiring.',
    temporary_email: 'Vaqtinchalik pochta manzili qabul qilinmaydi. Doimiy emailingizni kiriting.',
    missing_mail_domain: 'Email domenida pochta serveri topilmadi. @ dan keyingi qismini tekshiring.',
    email_address_invalid: 'Elektron pochta manzili yaroqsiz.',
    email_address_not_authorized: 'Ushbu manzilga xat yuborishga ruxsat berilmagan.',
    email_not_confirmed: 'Avval elektron pochtangizni tasdiqlang.',
    otp_expired: 'Kod yaroqsiz yoki muddati tugagan. Yangi kod so‘rang.',
    phone_exists: 'Telefon raqami boshqa hisobga biriktirilgan.',
    sms_send_failed: 'SMS yuborilmadi. SMS provayder sozlamalarini tekshiring.',
    over_sms_send_rate_limit: 'SMS yuborish limiti tugadi. Biroz kuting.',
    user_banned: 'Bu hisobga kirish vaqtincha cheklangan.',
  };
  if (details[error.code]) return details[error.code];
  if (error.status === 429 || error.code === 'over_email_send_rate_limit') return 'So‘rovlar limiti tugadi. Biroz kutib, qayta urinib ko‘ring.';
  if (normalized.includes('error sending confirmation email') || normalized.includes('error sending confirmation mail')) {
    return 'Tasdiqlash xatini yuborib bo‘lmadi. Administrator Supabase Auth jurnalidagi xatoni tekshirishi kerak.';
  }
  if (normalized.includes('invalid login credentials') || normalized.includes('invalid_credentials')) return 'Email yoki parol noto‘g‘ri.';
  if (normalized.includes('email not confirmed')) return 'Email manzilingizni tasdiqlang.';
  if (normalized.includes('already registered') || normalized.includes('user_already_exists')) return existingAccountMessage;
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
