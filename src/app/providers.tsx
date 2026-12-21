'use client';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { meKeys } from '@/features/auth/hooks/me-keys';
import { isUnauthenticated } from '@/lib/api/unwrap';

function createQueryClient() {
  // An expired session sends back to the sign-in page, whichever request finds out.
  const onError = (error: Error) => {
    if (isUnauthenticated(error)) queryClient.setQueryData(meKeys.all, null);
  };

  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: { networkMode: 'always', retry: 1, staleTime: 10_000 },
      mutations: { networkMode: 'always' },
    },
  });
  return queryClient;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster />
    </QueryClientProvider>
  );
}
