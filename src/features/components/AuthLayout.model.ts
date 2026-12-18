import { type ReactNode } from 'react';
import { useTheme } from '@/lib/providers/ThemeContext';

export type AuthLayoutProps = {
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  backHref?: string;
  children: ReactNode;
};

export function useAuthLayoutModel({ title, subtitle, footer, backHref, children }: AuthLayoutProps) {
  const { theme, toggleTheme, design, toggleDesign } = useTheme();

  return { title, subtitle, footer, backHref, children, theme, toggleTheme, design, toggleDesign };
}
