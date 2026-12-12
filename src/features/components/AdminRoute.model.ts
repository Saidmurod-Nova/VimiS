import { useAuth } from '@/lib/providers/AuthContext';

export function useAdminRouteModel() {
  const { user } = useAuth();
  return { user };
}
