import ProtectedLayout from '@/components/ProtectedLayout';
import type { ReactNode } from 'react';

export const metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function ProtectedRouteLayout({ children }: { children: ReactNode }) {
  return <ProtectedLayout>{children}</ProtectedLayout>;
}
