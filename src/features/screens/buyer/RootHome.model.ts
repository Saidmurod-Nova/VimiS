import { useAuth } from '@/lib/providers/AuthContext';

export function useRootHomeModel() {
  const { isAuthenticated, authChecked } = useAuth();

  if (!authChecked) return { variant: 0 as const };
  return { variant: 1 as const, isAuthenticated };
}
