'use client';

import AccountLoader from '@/components/AccountLoader';
import { Suspense } from 'react';
import { useLoginRedirect } from '@/features/components/ProtectedLayout.model';
import ProtectedRoute from '@/components/ProtectedRoute';

function LoginRedirect() {
  return useLoginRedirect();
}

export default function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute
      unauthenticatedElement={
        <Suspense fallback={<AccountLoader />}>
          <LoginRedirect />
        </Suspense>
      }
    >
      {children}
    </ProtectedRoute>
  );
}
