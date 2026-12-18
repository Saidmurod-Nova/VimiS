import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePathname } from 'next/navigation';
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
  const isCompleted = pathname.startsWith('/courier/completed');
  const isHome = !isCompleted;
  const title = isCompleted ? 'Arxiv buyurtmalar' : isHome ? 'Bosh menyu' : 'Buyurtma tafsilotlari';

  return {
    children,
    isSupabaseBacked,
    sidebarOpen,
    title,
    onClickSetSidebarOpen: () => setSidebarOpen((open) => !open),
  };
}
