import { normalizeReturnTo } from '@/lib/auth/authReturnTo';
import { requireSupabase } from '@/lib/supabase/supabase';

/**
 * Starts Google OAuth in Supabase and redirects back to the app callback route.
 * The callback page reads the session and then routes the user back to the
 * original page. Keep the final redirect URL same-origin and explicit.
 */
export async function signInWithGoogleSupabase(returnTo = '/') {
  const client = requireSupabase();
  const safeReturnTo = normalizeReturnTo(returnTo);
  const callbackUrl = new URL('/auth/callback', window.location.origin);
  callbackUrl.searchParams.set('returnTo', safeReturnTo);

  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: callbackUrl.toString(),
      queryParams: { access_type: 'offline', prompt: 'consent' },
    },
  });

  if (error) throw error;
}
