import { checkPhone } from '@/lib/auth/veriphone';
import { registrationError } from '@/lib/auth/registrationValidation';
import { NextRequest, NextResponse } from 'next/server';

const headers = { 'Cache-Control': 'private, no-store' };
const denied = () =>
  NextResponse.json({ message: 'Sessiya tasdiqlanmadi.', code: 'session_not_found' }, { status: 401, headers });

// Only credentials, a PKCE code or a one-time email proof can establish a session.
// Never accept an access or refresh token from the caller as proof of identity.
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (
    !origin ||
    !URL.canParse(origin) ||
    new URL(origin).host !== request.headers.get('host') ||
    request.headers.get('x-vimis-session') !== '1' ||
    !request.headers.get('content-type')?.startsWith('application/json')
  )
    return denied();
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return denied();
  const secure = origin.startsWith('https://');
  const name = secure ? '__Host-vimis-session' : 'vimis-session';
  const options = { httpOnly: true, secure, sameSite: 'lax' as const, path: '/' };
  const clear = (response: NextResponse) => {
    response.cookies.set(name, '', { ...options, maxAge: 0 });
    return response;
  };
  const input = await request.json().catch(() => null);
  const action = input?.action;
  const body = input?.body;
  const client = request.headers.get('x-vercel-forwarded-for')?.split(',')[0] || 'local';
  if (action === 'check_phone') {
    return NextResponse.json({ status: await checkPhone(body?.phone, client) }, { headers });
  }
  const cookie = request.cookies.get(name)?.value;
  // Upgrade old sessionId:refreshToken cookies on the next successful refresh.
  const refresh = cookie?.includes(':') ? cookie.slice(cookie.indexOf(':') + 1) : cookie;
  if (action === 'clear') return clear(NextResponse.json(null, { headers }));
  const restoring = action === 'restore' || action === 'refresh_token';
  let path: string;
  let payload;
  if (restoring) {
    if (!refresh) return action === 'restore' ? NextResponse.json(null, { headers }) : denied();
    if (action === 'refresh_token' && !body?.refresh_token) return denied();
    path = 'token?grant_type=refresh_token';
    payload = { refresh_token: refresh };
  } else if (action === 'password' && body?.email && body.password) {
    path = 'token?grant_type=password';
    payload = { email: body.email, password: body.password, gotrue_meta_security: body.gotrue_meta_security };
  } else if (action === 'pkce' && body?.auth_code && body.code_verifier) {
    path = 'token?grant_type=pkce';
    payload = { auth_code: body.auth_code, code_verifier: body.code_verifier };
  } else if (action === 'signup' && body?.email && body.password) {
    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !body.gotrue_meta_security?.captcha_token) {
      return NextResponse.json({ code: 'captcha_failed', message: 'captcha_failed' }, {
        status: 422, headers: { ...headers, 'X-Supabase-Api-Version': '2024-01-01' },
      });
    }
    const code = await registrationError(body.email, body.data?.phone, client);
    if (code) return NextResponse.json({ code, message: code }, {
      status: 422, headers: { ...headers, 'X-Supabase-Api-Version': '2024-01-01' },
    });
    path = 'signup';
    payload = {
      email: body.email,
      password: body.password,
      data: body.data,
      code_challenge: body.code_challenge,
      code_challenge_method: body.code_challenge_method,
      gotrue_meta_security: body.gotrue_meta_security,
    };
  } else if (action === 'verify' && body?.token_hash && ['signup', 'recovery', 'email'].includes(body.type)) {
    path = 'verify';
    payload = { type: body.type, token_hash: body.token_hash };
  } else if (action === 'verify' && body?.type === 'phone_change' && body.phone && body.token) {
    path = 'verify';
    payload = { type: body.type, phone: body.phone, token: body.token };
  } else return denied();
  try {
    const result = await fetch(base + '/auth/v1/' + path, {
      method: 'POST',
      headers: {
        apikey: key,
        'Content-Type': 'application/json',
        'User-Agent': request.headers.get('user-agent') || 'VimiS',
        'X-Supabase-Api-Version': '2024-01-01',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    const data = await result.json();
    if (!result.ok) {
      const error = NextResponse.json(data, {
        status: result.status,
        headers: { ...headers, 'X-Supabase-Api-Version': '2024-01-01' },
      });
      return restoring && [400, 401, 403].includes(result.status) ? clear(error) : error;
    }
    if (!data.access_token && !data.refresh_token && (action === 'signup' || body?.type === 'phone_change'))
      return NextResponse.json(data, { headers });
    // Claims come exclusively from the configured Supabase token endpoint.
    const claims = JSON.parse(Buffer.from(data.access_token.split('.')[1], 'base64url').toString());
    if (
      !claims.session_id ||
      !data.refresh_token ||
      claims.sub !== data.user?.id
    )
      return denied();
    // The SDK needs a refresh handle. The session ID alone cannot refresh anything.
    const mismatch = action === 'refresh_token' && body.refresh_token !== claims.session_id;
    // Keep the rotated cookie even when the caller has a stale session handle.
    const response = mismatch ? denied() : NextResponse.json(
      {
        access_token: data.access_token,
        token_type: 'bearer',
        expires_at: claims.exp,
        expires_in: data.expires_in,
        refresh_token: claims.session_id,
        user: data.user,
      },
      { headers },
    );
    response.cookies.set(name, data.refresh_token, {
      ...options,
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch {
    return NextResponse.json({ message: 'Sessiya xizmatiga ulanib bo‘lmadi.' }, { status: 503, headers });
  }
}
