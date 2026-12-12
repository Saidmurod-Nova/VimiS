import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePathname } from 'next/navigation';
import { useReducedMotion } from 'framer-motion';
import { useCourierDemo } from '@/lib/providers/CourierDemoContext';

export function useNavigationLinkModel({ item, compact = false }) {
  const Icon = item.icon;
  return { item, compact, Icon };
}
export function useCourierLayoutModel({ children }) {
  const pathname = usePathname();
  const { isSupabaseBacked } = useCourierDemo();
  const [{ sidebarOpen }, { sidebarOpen: setSidebarOpen }] = useScreenFields('CourierLayout', {
    sidebarOpen: true,
  });
  const shouldReduceMotion = useReducedMotion();
  const isCompleted = pathname.startsWith('/courier/completed');
  const isHome = !isCompleted;
  const title = isCompleted ? 'Arxiv buyurtmalar' : isHome ? 'Bosh menyu' : 'Buyurtma tafsilotlari';

  return {
    children,
    isSupabaseBacked,
    sidebarOpen,
    shouldReduceMotion,
    isCompleted,
    isHome,
    title,
    onClickSetSidebarOpen: () => setSidebarOpen((open) => !open),
  };
}
