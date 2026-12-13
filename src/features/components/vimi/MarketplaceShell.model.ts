import { useFooterTabs } from '@/lib/hooks/useFooterTabs';
import { isSupabaseMode } from '@/lib/supabase/supabase';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePathname, useRouter } from 'next/navigation';
import { Home, LayoutGrid, Search, ShoppingBag, ShoppingCart } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useCart } from '@/lib/providers/CartContext';
import { useAuth } from '@/lib/providers/AuthContext';

export function useNavigationLinkModel({ item, mobile = false, drawer = false, onClick = undefined }) {
  const Icon = item.icon;
  const shouldReduceMotion = useReducedMotion();

  return { item, mobile, drawer, onClick, Icon, shouldReduceMotion };
}
export function useMarketplaceShellModel({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { totalItems } = useCart();
  const [{ menuOpen }, { menuOpen: setMenuOpen }] = useScreenFields('MarketplaceShell', {
    menuOpen: false,
  });
  const isHome = !!user && pathname === '/' + user.id;
  function openSearch(value: string) {
    router.push(value ? '/search?' + new URLSearchParams({ q: value }) : '/search');
  }
  const showShell = pathname !== '/' && (!/^\/[a-f0-9-]{36}$/i.test(pathname) || isHome);
  const tabs = useFooterTabs(showShell);
  if (!showShell) {
    return { variant: 0 as const, children };
  }
  const bottomNavigation = [
    { to: '/', label: 'Bosh sahifa', icon: Home, end: true },
    { to: '/catalog', label: 'Katalog', icon: LayoutGrid },
    { to: '/search', label: 'Qidiruv', icon: Search },
    { to: '/cart', label: 'Savat', icon: ShoppingCart, badge: totalItems },
    { to: '/orders', label: 'Buyurtmalar', icon: ShoppingBag },
  ];

  return {
    ...tabs,
    isSupabaseMode,
    variant: 1 as const,
    children,
    pathname,
    totalItems,
    menuOpen,
    setMenuOpen,
    isHome,
    bottomNavigation,
    onClickSetMenuOpen: () => setMenuOpen((open) => !open),
    onFocusQ: (event) => openSearch(event.currentTarget.value),
    onClickSetMenuOpen2: () => setMenuOpen(false),
  };
}
