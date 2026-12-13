'use client';

import { redirect } from 'next/navigation';
import { useAuth } from '@/lib/providers/AuthContext';
import MarketplaceHome from './MarketplaceHome';

export default function Dashboard({ userId }: { userId: string }) {
  const { user, authChecked } = useAuth();
  if (!authChecked)
    return (
      <div role="status" className="grid min-h-svh place-items-center">
        Hisob tekshirilmoqda…
      </div>
    );
  if (!user || user.id !== userId) redirect('/login?error=access_denied');
  return <MarketplaceHome />;
}
