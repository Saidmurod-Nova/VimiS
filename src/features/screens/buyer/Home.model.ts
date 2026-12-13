import { useAuth } from '@/lib/providers/AuthContext';
import { useTheme } from '@/lib/providers/ThemeContext';

export function useHomeModel() {
  const { theme, toggleTheme } = useTheme();

  const {user}=useAuth();
 return {theme,toggleTheme, dashboard:user ? '/'+user.id:null};
}
