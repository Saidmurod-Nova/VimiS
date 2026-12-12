import { usePathname } from 'next/navigation';
import { useAppSelector } from '@/lib/store/hooks/typed';

export function usePageNotFoundModel() {
  const pageName = usePathname().slice(1);
  const user = useAppSelector((state) => state.auth.user);
  return { pageName, user };
}
