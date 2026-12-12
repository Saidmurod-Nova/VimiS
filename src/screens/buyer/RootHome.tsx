'use client';

import { useRootHomeModel } from '@/features/screens/buyer/RootHome.model';
import VimiLogo from '@/components/vimi/VimiLogo';
import LandingHome from '@/screens/buyer/Home';
import MarketplaceHome from '@/screens/buyer/MarketplaceHome';

export default function RootHome() {
  const model = useRootHomeModel();
  if (model.variant === 0) {
    return (
      <>
        <div
          className="session-wait min-h-svh place-items-center bg-background"
          role="status"
          aria-label="Hisob tekshirilmoqda"
        >
          <div className="motion-safe:animate-pulse">
            <VimiLogo />
          </div>
        </div>
        <div className="session-pending-landing">
          <LandingHome />
        </div>
      </>
    );
  }
  const { isAuthenticated } = model;
  return isAuthenticated ? <MarketplaceHome /> : <LandingHome />;
}
