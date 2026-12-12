import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePathname } from 'next/navigation';
import { BarChart3, LayoutDashboard, Package, Users, Settings, ShoppingBag, Store } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function currentSection(pathname, businessId) {
  const suffix = pathname.slice(`/business/${businessId}`.length).split('/').filter(Boolean);
  if (suffix[0] === 'products') return suffix[1] === 'categories' ? 'Kategoriyalar' : 'Mahsulotlar';
  if (suffix[0] === 'orders') return 'Buyurtmalar';
  if (suffix[0] === 'customers') return 'Mijozlar';
  if (suffix[0] === 'analytics') return 'Tahlillar';
  if (suffix[0] === 'settings') return 'Sozlamalar';
  if (suffix[0] === 'branches') return 'Filiallar';
  if (suffix[0] === 'telegram') return 'Telegram';
  return 'Umumiy ko‘rinish';
}

export function useBusinessBottomTabNavModel({ items }) {
  const shouldReduceMotion = useReducedMotion();

  return { items, shouldReduceMotion };
}
export function useBusinessConsoleShellModel({ children }) {
  const pathname = usePathname();
  const { selectedBusiness, refresh } = useBusiness();
  const [
    { sidebarOpen, desktopSidebarOpen },
    { sidebarOpen: setSidebarOpen, desktopSidebarOpen: setDesktopSidebarOpen },
  ] = useScreenFields('BusinessConsoleShell', {
    sidebarOpen: false,
    desktopSidebarOpen: true,
  });

  if (!selectedBusiness) return { variant: 0 as const };

  const base = `/business/${selectedBusiness.id}`;
  const section = currentSection(pathname, selectedBusiness.id);
  const isOverview = pathname === base;
  const consoleItems = [
    { to: base, label: 'Umumiy ko‘rinish', icon: LayoutDashboard, end: true },
    { to: `${base}/products`, label: 'Mahsulotlar', icon: Package, end: true },
    { to: `${base}/products/categories`, label: 'Kategoriyalar', icon: Store, end: true },
    { to: `${base}/orders`, label: 'Buyurtmalar', icon: ShoppingBag },
    { to: `${base}/customers`, label: 'Mijozlar', icon: Users },
    { to: `${base}/analytics`, label: 'Tahlillar', icon: BarChart3 },
    { to: `${base}/settings`, label: 'Biznes sozlamalari', icon: Settings },
  ];
  const mobileTabs = [
    { to: base, label: 'Boshqaruv', icon: LayoutDashboard, end: true },
    { to: `${base}/products`, label: 'Mahsulotlar', icon: Package },
    { to: `${base}/orders`, label: 'Buyurtmalar', icon: ShoppingBag },
    { to: `${base}/settings`, label: 'Sozlamalar', icon: Settings },
  ];

  return {
    variant: 1 as const,
    children,
    selectedBusiness,
    refresh,
    sidebarOpen,
    desktopSidebarOpen,
    base,
    section,
    isOverview,
    consoleItems,
    mobileTabs,
    onClickSetSidebarOpen: () => setSidebarOpen(false),
    onToggleSidebarSetDesktopSidebarOpen: () => setDesktopSidebarOpen((open) => !open),
    onToggleMobileNavSetSidebarOpen: () => setSidebarOpen((open) => !open),
  };
}
