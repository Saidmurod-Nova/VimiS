'use client';

import { redirect, usePathname, useSearchParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';

function LoginRedirect() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const returnTo = search ? pathname + '?' + search : pathname;
  return redirect('/login?returnTo=' + encodeURIComponent(returnTo));
}

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute unauthenticatedElement={<LoginRedirect />}>{children}</ProtectedRoute>;
}
