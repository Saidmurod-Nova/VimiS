'use client';
import CookieConsent from "@/components/CookieConsent";

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/api/query-client';
import { ThemeProvider } from '@/lib/providers/ThemeContext';
import { Toaster } from '@/components/ui/toaster';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClientInstance}>
        {children}
        <CookieConsent />
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
