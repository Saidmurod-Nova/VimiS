import { toast } from 'sonner';
import { useAuth } from '@/lib/providers/AuthContext';
import { useBusiness } from '@/lib/providers/BusinessContext';
import { useTheme } from '@/lib/providers/ThemeContext';

export function usePlatformAccountMenuModel({ experience }: { experience: 'landing' | 'marketplace' | 'business' }) {
  const { user, logout } = useAuth();
  const { businesses } = useBusiness();
  const { theme, toggleTheme, design, toggleDesign } = useTheme();
  const isBusiness = experience === 'business';
  const displayName = user?.full_name || user?.email || 'Profil';
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      toast.error(error?.message || 'Hisobdan chiqib bo‘lmadi. Qayta urinib ko‘ring.');
    }
  };

  return {
    compact: experience === 'landing',
    user,
    businesses,
    theme,
    toggleTheme,
    design,
    toggleDesign,
    isBusiness,
    displayName,
    handleLogout,
  };
}
