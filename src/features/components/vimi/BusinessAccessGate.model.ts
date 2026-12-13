import { useEffect, useReducer } from 'react';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { newFlowId } from '@/lib/auth/authFlowUrl';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/providers/AuthContext';
import { accountApi } from '@/lib/api/accountApi';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useBusinessAccessGateModel({ children }) {
  const router = useRouter();
  const { id, businessId } = useParams();
  const { businesses, loading, error, refresh } = useBusiness();
  const business = businesses.find((item) => item.id === (businessId || id));

  const { user } = useAuth();
  const access = accountApi.useAccessQuery(user?.id || '', {
    skip: !user,
    pollingInterval: 60000,
  });
  const current = access.currentData?.find((item) => item.business_id === (businessId || id));
  const key = user?.id + ':' + (businessId || id);
  const [{ checked, phase }, update] = useDraft({
    checked: false,
    phase: 'initial' as 'initial' | 'active' | 'renew',
  }, key);
  const [, tick] = useReducer((n: number) => n + 1, 0);
  const { refetch } = access;
  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    void refetch().then(() => {
      if (active) update({ checked: true });
    });
    return () => { active = false; };
  }, [key, user?.id, refetch, update]);

  const deadline = current?.expiresAt ?? 0;
  const admitted = !!current?.configured && current.unlocked && deadline > Date.now();
  useEffect(() => {
    if (!admitted) return;
    const check = () => {
      if (Date.now() >= deadline) tick();
    };
    const timer = window.setTimeout(check, Math.max(0, deadline - Date.now()) + 1);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, [admitted, deadline]);

  const ready = checked && !!current && !access.isError;
  useEffect(() => {
    if (ready && admitted && phase !== 'active') update({ phase: 'active' });
  }, [ready, admitted, phase, update]);

  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    if (!admitted) url.searchParams.set('challenge', newFlowId());
    else if (url.searchParams.has('challenge')) url.searchParams.delete('challenge');
    else return;
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }, [ready, admitted, key]);

  if (access.isLoading || !user || !checked) return { variant: 0 as const };
  if (access.isError) return { variant: 1 as const, access };
  if (!current) return { variant: 5 as const };
  if (!admitted && current.configured && phase !== 'initial') {
    const leave = () => router.replace('/business');
    return {
      variant: 7 as const,
      current,
      renewing: phase === 'renew',
      resume: () => update({ phase: 'renew' }),
      leave,
      onOpenChange: (open: boolean) => { if (!open) leave(); },
      onInteractOutside: (event: Event) => event.preventDefault(),
    };
  }
  if (!admitted) return { variant: 2 as const, current };
  if (loading && !business) return { variant: 3 as const };
  if (error) return { variant: 4 as const, error, refresh };
  if (!business) {
    return { variant: 5 as const };
  }
  return { variant: 6 as const, children };
}
