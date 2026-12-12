import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useRouter, usePathname } from 'next/navigation';
import {
  BarChart3,
  BriefcaseBusiness,
  Home,
  LayoutDashboard,
  LayoutGrid,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Store,
  User,
  Wrench,
} from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useBusiness } from '@/lib/providers/BusinessContext';

export const marketplaceNav = [
  { to: '/', label: 'Bosh sahifa', icon: Home },
  { to: '/catalog', label: 'Mahsulotlar', icon: Package },
  { to: '/services', label: 'Xizmatlar', icon: Wrench },
  { to: '/categories', label: 'Kategoriyalar', icon: LayoutGrid },
];
export const accountNav = [
  { to: '/profile', label: 'Profil', icon: User },
  { to: '/orders', label: 'Buyurtmalarim', icon: ShoppingBag },
  { to: '/settings', label: 'Sozlamalar', icon: Settings },
];
export function isActive(pathname, to) {
  return pathname === to || (to !== '/' && to !== '/seller' && pathname.startsWith(to + '/'));
}

export function useMobileNavItemModel({ to, label, icon: Icon, active }) {
  const shouldReduceMotion = useReducedMotion();

  return { to, label, Icon, active, shouldReduceMotion };
}
export function useModeSwitcherModel({ isSeller, hasBusiness, onNavigate, compact = false }) {
  const router = useRouter();
  const destination = isSeller ? '/' : hasBusiness ? '/seller' : '/seller/businesses/new';
  return {
    isSeller,
    hasBusiness,
    compact,
    onClickButton: () => {
      router.push(destination);
      onNavigate?.();
    },
  };
}
export function useAppShellModel({ children }) {
  const pathname = usePathname();
  const { businesses, loading: businessesLoading } = useBusiness();
  const [
    { isSidebarOpen, isMobileNavOpen },
    { isSidebarOpen: setIsSidebarOpen, isMobileNavOpen: setIsMobileNavOpen },
  ] = useScreenFields('AppShell', {
    isSidebarOpen: true,
    isMobileNavOpen: false,
  });
  const isSeller = pathname.startsWith('/seller');
  const hasBusiness = businesses.length > 0;
  const businessNav = [
    { to: '/seller/businesses', label: 'Bizneslarim', icon: BriefcaseBusiness },
    { to: '/seller/businesses/new', label: 'Biznes yaratish', icon: Plus },
    ...(hasBusiness && !businessesLoading
      ? [
          { to: '/seller', label: 'Biznes boshqaruvi', icon: LayoutDashboard },
          { to: '/seller/products', label: 'Mahsulotlar', icon: Package },
          { to: '/seller/orders', label: 'Biznes buyurtmalari', icon: ShoppingBag },
          { to: '/seller/statistics', label: 'Statistika', icon: BarChart3 },
          { to: '/seller/profile', label: 'Biznes profili', icon: Store },
        ]
      : []),
  ];
  const groups = [
    { label: 'Savdo maydoni', items: marketplaceNav },
    { label: 'Biznes', items: businessNav },
    { label: 'Hisob', items: accountNav },
  ];
  const mobileNav = isSeller
    ? hasBusiness && !businessesLoading
      ? [
          { to: '/seller', label: 'Boshqaruv', icon: LayoutDashboard },
          { to: '/seller/products', label: 'Mahsulotlar', icon: Package },
          { to: '/seller/orders', label: 'Buyurtmalar', icon: ShoppingBag },
          { to: '/seller/profile', label: 'Profil', icon: User },
        ]
      : [
          { to: '/seller/businesses', label: 'Bizneslarim', icon: BriefcaseBusiness },
          { to: '/seller/businesses/new', label: 'Yaratish', icon: Plus },
          { to: '/profile', label: 'Profil', icon: User },
        ]
    : [
        { to: '/', label: 'Bosh sahifa', icon: Home },
        { to: '/catalog', label: 'Mahsulotlar', icon: Package },
        { to: '/orders', label: 'Buyurtmalar', icon: ShoppingBag },
        { to: '/profile', label: 'Profil', icon: User },
      ];

  return {
    children,
    pathname,
    isSidebarOpen,
    isMobileNavOpen,
    isSeller,
    hasBusiness,
    groups,
    mobileNav,
    onClickSetIsMobileNavOpen: () => setIsMobileNavOpen(false),
    onToggleSidebarSetIsSidebarOpen: () => setIsSidebarOpen((open) => !open),
    onToggleMobileNavSetIsMobileNavOpen: () => setIsMobileNavOpen((open) => !open),
  };
}
