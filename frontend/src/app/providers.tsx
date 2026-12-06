'use client';

import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useAuth } from '@clerk/nextjs';
import { useEffect, useRef, useState } from 'react';

import { MotionConfig, LazyMotion, domAnimation } from 'framer-motion';
import { AiQuotaProvider } from '@/components/providers/ai-quota-provider';

function ClerkQuerySync() {
  const { isLoaded, userId } = useAuth();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded) return;
    if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
      queryClient.clear();
    }
    prevUserIdRef.current = userId ?? null;
  }, [isLoaded, userId, queryClient]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ClerkQuerySync />
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <AiQuotaProvider>
            {children}
          </AiQuotaProvider>
          <ReactQueryDevtools initialIsOpen={false} />
        </MotionConfig>
      </LazyMotion>
    </QueryClientProvider>
  );
}
