import { isSupabaseMode } from '@/lib/supabase/supabase';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/providers/AuthContext';
import { useBuyer } from '@/lib/providers/BuyerContext';
import { useBusiness } from '@/lib/providers/BusinessContext';
import { listUserSessions, revokeOtherUserSessions, revokeUserSession } from '@/lib/auth/userSessions';

export function useProfileModel() {
  const { user, logout } = useAuth();
  const { selectedLocation } = useBuyer();
  const { businesses, loading: businessesLoading } = useBusiness();
  const router = useRouter();
  const [pendingSession, setPendingSession] = usePrivateField('');
  const [{ devicesOpen }, setDevices] = useDraft({ devicesOpen: false }, user?.id);
  const [sessions, setSessions] = usePrivateField([]);
  const [{ loadingSessions, busyAction, sessionError }, updateView] = useDraft(
    {
      loadingSessions: false,
      busyAction: '',
      sessionError: '',
    },
    'Profile',
  );
  const [{ confirmRevokeOthers }, { confirmRevokeOthers: setConfirmRevokeOthers }] = useScreenFields('Profile', {
    confirmRevokeOthers: false,
  });
  const locLabel =
    selectedLocation?.address || selectedLocation?.city || selectedLocation?.region || 'Joylashuv tanlanmagan';

  const handleBusinessSelect = (businessId) => {
    router.push(`/business/${businessId}`);
  };

  const revision = useRef(0);
  const loadSessions = async () => {
    const current = ++revision.current;
    updateView({ loadingSessions: true });
    updateView({ sessionError: '' });
    try {
      const result = await listUserSessions();
      if (current === revision.current) setSessions(result.sessions);
    } catch (error) {
      if (current === revision.current)
        updateView({ sessionError: error?.message || 'Qurilmalar ro‘yxatini yuklab bo‘lmadi.' });
    } finally {
      if (current === revision.current) updateView({ loadingSessions: false });
    }
  };

  useEffect(() => {
    setSessions([]);
    if (!devicesOpen || !user?.id) return;
    void loadSessions();
    const refresh = () => {
      if (!document.hidden) void loadSessions();
    };
    document.addEventListener('visibilitychange', refresh);
    return () => {
      ++revision.current;
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [user?.id, devicesOpen]);

  const onRevokeSession = async (sessionId) => {
    updateView({ busyAction: sessionId });
    updateView({ sessionError: '' });
    try {
      await revokeUserSession(sessionId);
      await loadSessions();
    } catch (error) {
      updateView({ sessionError: error?.message || 'Sessionni bekor qilib bo‘lmadi.' });
    } finally {
      updateView({ busyAction: '' });
    }
  };

  const onRevokeOthers = async () => {
    updateView({ busyAction: 'others' });
    updateView({ sessionError: '' });
    try {
      await revokeOtherUserSessions();
      await loadSessions();
    } catch (error) {
      updateView({ sessionError: error?.message || 'Boshqa sessionlarni bekor qilib bo‘lmadi.' });
    } finally {
      updateView({ busyAction: '' });
    }
  };

  return {
    isSupabaseMode,
    user,
    businesses,
    businessesLoading,
    sessions,
    loadingSessions,
    loadSessions,
    busyAction,
    sessionError,
    confirmRevokeOthers,
    setConfirmRevokeOthers,
    locLabel,
    handleBusinessSelect,
    onClickCourier: () => router.push('/courier'),
    onClickProfile: () => router.push('/profile/edit'),
    onClickLocations: () => router.push('/locations'),
    onClickProfile2: () => router.push('/profile/telegram'),
    onClickSetConfirmRevokeOthers: () => setConfirmRevokeOthers(true),
    devicesOpen,
    toggleDevices: (devicesOpen: boolean) => setDevices({ devicesOpen }),
    pendingSession,
    closePending: () => setPendingSession(''),
    onClickSession: (session) => () => setPendingSession(session.id),
    confirmSession: () => {
      if (pendingSession && !busyAction) void onRevokeSession(pendingSession);
      setPendingSession('');
    },
    onConfirmConfirmRevokeOthers: () => {
      setConfirmRevokeOthers(false);
      onRevokeOthers();
    },
    onClickSeller: () => router.push('/seller'),
    onClickSettingsRow: () => logout(),
  };
}
