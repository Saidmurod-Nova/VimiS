import { isSupabaseMode } from '@/lib/supabase/supabase';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useEffect } from 'react';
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

  const loadSessions = async () => {
    updateView({ loadingSessions: true });
    updateView({ sessionError: '' });
    try {
      const result = await listUserSessions();
      setSessions(result.sessions || []);
    } catch (error) {
      updateView({ sessionError: error?.message || 'Qurilmalar ro‘yxatini yuklab bo‘lmadi.' });
    } finally {
      updateView({ loadingSessions: false });
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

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
    onClickSession: (session) => () => onRevokeSession(session.id),
    onConfirmConfirmRevokeOthers: () => {
      setConfirmRevokeOthers(false);
      onRevokeOthers();
    },
    onClickSeller: () => router.push('/seller'),
    onClickSettingsRow: () => logout(),
  };
}
