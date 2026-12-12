'use client';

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
        <Suspense fallback={<div className="fixed inset-0" role="status" />}>
          <LoginRedirect />
        </Suspense>
      }
    >
      {children}
    </ProtectedRoute>
  );
}
