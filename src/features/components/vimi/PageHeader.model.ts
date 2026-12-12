import { useRouter } from 'next/navigation';

export function usePageHeaderModel({ title, subtitle = '', action = null, backTo = null, className = '' }) {
  const router = useRouter();
  return { title, subtitle, action, backTo, className, onClickIconButton: () => router.push(backTo) };
}
