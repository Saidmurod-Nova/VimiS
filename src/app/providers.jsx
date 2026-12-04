'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { ThemeProvider } from '@/lib/ThemeContext';
import { Toaster } from '@/components/ui/toaster';

export default function Providers({ children }) {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClientInstance}>
        {children}
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
