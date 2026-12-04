'use client';

import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { BusinessProvider } from '@/lib/BusinessContext';
import { BuyerProvider } from '@/lib/BuyerContext';
import { CartProvider } from '@/lib/CartContext';
import { CourierDemoProvider } from '@/lib/CourierDemoContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

function Platform({ children }) {
  const { isLoadingAuth, isLoadingPublicSettings, authError, user } = useAuth();
  if (isLoadingAuth || isLoadingPublicSettings) {
    return (
      <div className="fixed inset-0 flex items-center justify-center" role="status" aria-label="Yuklanmoqda">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }
  if (authError?.type === 'user_not_registered') return <UserNotRegisteredError />;
  return (
    <CourierDemoProvider key={user?.id || 'signed-out'}>
      <BusinessProvider>
        <BuyerProvider><CartProvider>{children}</CartProvider></BuyerProvider>
      </BusinessProvider>
    </CourierDemoProvider>
  );
}

export default function PlatformLayout({ children }) {
  return <AuthProvider><Platform>{children}</Platform></AuthProvider>;
}
