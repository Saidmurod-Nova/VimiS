import { useTheme } from '@/lib/providers/ThemeContext';

export function useHomeModel() {
  const { theme, toggleTheme } = useTheme();

  return { theme, toggleTheme };
}
