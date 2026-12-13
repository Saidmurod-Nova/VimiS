'use client';

import AccountLoader from '@/components/AccountLoader';
import { usePathname, useSelectedLayoutSegment } from 'next/navigation';
import { useAccountChannel } from '@/lib/hooks/useAccountChannel';
import { AuthProvider, useAuth } from '@/lib/providers/AuthContext';
import { BusinessProvider } from '@/lib/providers/BusinessContext';
import { BuyerProvider } from '@/lib/providers/BuyerContext';
import { CartProvider } from '@/lib/providers/CartContext';
import { CourierDemoProvider } from '@/lib/providers/CourierDemoContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

function isPublicSeoRoute(pathname: string | null) {
  return [
    '/',
    '/catalog',
    '/categories',
    '/search',
    '/services',
  ].includes(pathname || '') || ['/store/', '/product/', '/branch/'].some((prefix) =>
    (pathname || '').startsWith(prefix),
  );
}

function Platform({ children }: { children: React.ReactNode }) {
  const { isLoadingAuth, isLoadingPublicSettings, authError, user, checkUserAuth } = useAuth();
  useAccountChannel(user?.id, checkUserAuth);
  const segment = useSelectedLayoutSegment();
  const pathname = usePathname();
  const isMarketplaceRoute =
    segment === '(marketplace)' || isPublicSeoRoute(pathname);
  if ((isLoadingAuth || isLoadingPublicSettings) && !isMarketplaceRoute) {
    return <AccountLoader />;
  }
  if (authError?.type === 'user_not_registered') return <UserNotRegisteredError />;
  return (
    <CourierDemoProvider key={pathname.startsWith('/auth/') || pathname === '/reset-password' ? 'auth-flow' : user?.id || 'signed-out'}>
      <BusinessProvider>
        <BuyerProvider><CartProvider>{children}</CartProvider></BuyerProvider>
      </BusinessProvider>
    </CourierDemoProvider>
  );
}

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider><Platform>{children}</Platform></AuthProvider>;
}
