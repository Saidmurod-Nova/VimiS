import { useEffect } from 'react';
import { useAuth } from '@/lib/providers/AuthContext';

export function useProtectedRouteModel({ children, fallback = undefined, unauthenticatedElement }) {
  const { isAuthenticated, isLoadingAuth, authChecked, authError, checkUserAuth } = useAuth();

  useEffect(() => {
    if (!authChecked && !isLoadingAuth) {
      checkUserAuth();
    }
  }, [authChecked, isLoadingAuth, checkUserAuth]);

  if (isLoadingAuth || !authChecked) {
    return { variant: 0 as const, fallback };
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return { variant: 1 as const };
    }
    return { variant: 2 as const, unauthenticatedElement };
  }

  if (!isAuthenticated) {
    return { variant: 3 as const, unauthenticatedElement };
  }

  return { variant: 4 as const, children };
}
