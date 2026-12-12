'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import AuthLayout from '@/components/AuthLayout';
import { requireSupabase } from '@/lib/supabase';
import ResetPassword from './ResetPassword';

export default function EmailLink({ type }: { type: 'signup' | 'recovery' }) {
  const request = useRef<Promise<string> | null>(null);
  const [email, setEmail] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    if (!request.current) {
      const hash = new URLSearchParams(window.location.hash.slice(1)).get('token_hash');
      window.history.replaceState(window.history.state, '', window.location.pathname);
      request.current = (async () => {
        if (!hash) throw new Error();
        const { data, error } = await requireSupabase().auth.verifyOtp({type, token_hash:hash});
        if (error || !data.session || !data.user?.email) throw new Error();
        return data.user.email;
      })();
    }
    request.current.then(address => {
      if (!active) return;
      if (type === 'signup') window.location.replace('/');
      else setEmail(address);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [type]);

  if (type === 'recovery' && email) return <ResetPassword email={email} />;
  return <AuthLayout title={failed ? 'Havolani tasdiqlab bo‘lmadi' : 'Havola tekshirilmoqda…'}>
    {failed && <p role="alert">Havola ishlatilgan yoki muddati tugagan bo‘lishi mumkin. <Link className="text-primary underline" href={type === 'signup' ? '/register' : '/forgot-password'}>Yangi havola so‘rash</Link></p>}
  </AuthLayout>;
}
