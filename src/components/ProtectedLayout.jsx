'use client';

import { Suspense } from 'react';
import { redirect, usePathname, useSearchParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';

function LoginRedirect() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const returnTo = search ? pathname + '?' + search : pathname;
  return redirect('/login?returnTo=' + encodeURIComponent(returnTo));
}

export default function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute
      unauthenticatedElement={
        <Suspense fallback={<div className="fixed inset-0" role="status" />}>
          <LoginRedirect />
        </Suspense>
      }
    >
      {children}
    </ProtectedRoute>
  );
}
