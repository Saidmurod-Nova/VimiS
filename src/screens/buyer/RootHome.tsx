'use client';

import LandingHome from '@/screens/buyer/Home';
import MarketplaceHome from '@/screens/buyer/MarketplaceHome';
import { useAuth } from '@/lib/AuthContext';

export default function RootHome() {
  const { isAuthenticated, authChecked } = useAuth();

  if (!authChecked) return <LandingHome />;
  return isAuthenticated ? <MarketplaceHome /> : <LandingHome />;
}
