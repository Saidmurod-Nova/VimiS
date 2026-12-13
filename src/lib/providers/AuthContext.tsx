import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react';
import { getUser, sessionChanges } from '@/lib/auth/browserSession';
import { useDispatch, useSelector } from 'react-redux';
import type { User } from '@supabase/supabase-js';
import { authSlice, type AuthProfile } from '@/lib/store/slices/authSlice';
import type { State } from '@/lib/store/store';
import { requireSupabase, supabase, getAuthErrorMessage } from '@/lib/supabase/supabase';

type ProfileUpdates = Partial<Pick<AuthProfile, 'full_name' | 'phone' | 'avatar' | 'selected_location'>>;
type Actions = {
  logout(shouldRedirect?: boolean): Promise<void>;
  updateUser(updates?: ProfileUpdates): Promise<void>;
  navigateToLogin(): void;
  checkUserAuth(): Promise<void>;
  checkAppState(): Promise<void>;
};
const AuthContext = createContext<Actions | null>(null);

async function profileUser(user: User): Promise<AuthProfile> {
  const { data, error } = await requireSupabase().from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (error) throw error;
  return buildProfile(user, data || {});
}

function buildProfile(user: User, profile: Partial<AuthProfile> = {}): AuthProfile {
  const metadata = user.user_metadata || {};
  return {
    id: user.id, email: user.email || '',
    full_name: profile.full_name || metadata.full_name || metadata.name || '',
    confirmedPhone: user.phone_confirmed_at ? user.phone : '',
    phone: profile.phone || metadata.phone || '',
    avatar: profile.avatar || metadata.avatar_url || metadata.picture || '',
    role: profile.role || 'user', selected_location: profile.selected_location || null,
    data: { ...profile, phone: profile.phone || metadata.phone || '' },
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useDispatch();
  const generation = useRef(0);
  const user = useSelector((state: State) => state.auth.user);
  const update = useCallback((patch: Partial<State['auth']>) => dispatch(authSlice.actions.update(patch)), [dispatch]);

  const checkUserAuth = useCallback(async () => {
    const request = ++generation.current;
    try {
      const { data: { user: sessionUser }, error } = await getUser(requireSupabase());
      if (error) throw error;
      if (request !== generation.current) return;
      if (sessionUser) {
        // Start marketplace queries while resolving profile fields and role.
        dispatch(authSlice.actions.sessionRestored(buildProfile(sessionUser)));
      }
      const profile = sessionUser ? await profileUser(sessionUser).catch(() => buildProfile(sessionUser)) : null;
      if (request === generation.current) update({ user: profile, isAuthenticated: !!profile, authError: null });
    } catch (error) {
      if (request === generation.current) update({
        user: null, isAuthenticated: false,
        authError: { type: 'auth_required', message: getAuthErrorMessage(error, 'Profilni yuklab bo‘lmadi.') },
      });
    } finally {
      if (request === generation.current) update({ authChecked: true, isLoadingAuth: false, isLoadingPublicSettings: false });
    }
  }, [dispatch, update]);

  const checkAppState = useCallback(async () => {
    update({ appPublicSettings: supabase ? { provider: 'supabase' } : null });
    await checkUserAuth();
  }, [update, checkUserAuth]);

  useEffect(() => {
    // Other tabs keep their access token in memory. Re-read the server cookie on account changes.
    const reload = () => window.location.reload();
    const restore = (event:PageTransitionEvent) => { if(event.persisted) reload(); };
    sessionChanges?.addEventListener('message',reload);
    window.addEventListener('pageshow',restore);
    let timer: ReturnType<typeof setTimeout>;
    const subscription = supabase?.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return;
      ++generation.current;
      clearTimeout(timer);
      if (!session) {
        update({ user: null, isAuthenticated: false, authChecked: true, authError: null, isLoadingAuth: false, isLoadingPublicSettings: false });
        return;
      }
      // Supabase releases the auth lock after this callback returns.
      timer = setTimeout(() => { void checkUserAuth(); }, 0);
    }).data.subscription;
    void checkAppState();
    return () => { sessionChanges?.removeEventListener('message',reload); window.removeEventListener('pageshow',restore); ++generation.current; clearTimeout(timer); subscription?.unsubscribe(); };
  }, [checkUserAuth, checkAppState, update]);

  async function logout(shouldRedirect = true) {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(getAuthErrorMessage(error, 'Hisobdan chiqib bo‘lmadi.'));
    }
    update({ user: null, isAuthenticated: false });
    if (shouldRedirect) window.location.replace('/');
  }
  async function updateUser(updates: ProfileUpdates = {}) {
    if (!user) throw new Error('Profilni yangilash uchun hisobga kiring.');
    const fields = Object.fromEntries(Object.entries(updates)
      .filter(([key]) => ['full_name', 'phone', 'avatar', 'selected_location'].includes(key))
      .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]));
    const { data, error } = await requireSupabase().from('profiles').update(fields).eq('id', user.id).select('id').maybeSingle();
    if (error || !data) throw new Error('Profilni saqlab bo‘lmadi.');
    await checkUserAuth();
  }
  function navigateToLogin() {
    window.location.assign('/login?returnTo=' + encodeURIComponent(window.location.pathname + window.location.search));
  }
  return <AuthContext.Provider value={{ checkUserAuth, checkAppState, logout, updateUser, navigateToLogin }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const actions = useContext(AuthContext);
  const auth = useSelector((state: State) => state.auth);
  if (!actions) throw new Error('useAuth must be used within AuthProvider');
  return { ...auth, ...actions };
}
