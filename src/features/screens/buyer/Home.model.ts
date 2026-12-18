import { useLandingNavigation } from '@/lib/hooks/useLandingNavigation';
import { marketplaceApi } from '@/lib/api/marketplaceApi';
import { useSyncExternalStore } from 'react';
import { dashboardHint } from '@/lib/auth/browserSession';
import { useAuth } from '@/lib/providers/AuthContext';
import { useTheme } from '@/lib/providers/ThemeContext';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

const noHint = () => null;

export function useHomeModel() {
  const { theme, toggleTheme, design, toggleDesign } = useTheme();
  const { user, authChecked } = useAuth();
  const hint = useSyncExternalStore(subscribe, authChecked ? noHint : dashboardHint, noHint);
  const landingRef = useLandingNavigation();
  const catalog = marketplaceApi.useCatalogQuery();
  const products = catalog.data?.products.slice(0, 4) ?? [];
  return {
    landingRef,
    products,
    loading: catalog.isLoading,
    failed: catalog.isError,
    theme,
    toggleTheme,
    design,
    toggleDesign,
    dashboard: user ? '/' + user.id : hint,
    signedIn: !!user,
  };
}
