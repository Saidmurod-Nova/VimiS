import { redirect, usePathname, useSearchParams } from 'next/navigation';
export function useLoginRedirect() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const returnTo = search ? pathname + '?' + search : pathname;
  return redirect('/login?returnTo=' + encodeURIComponent(returnTo));
}
