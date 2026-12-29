import type { QueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { flushDeletions } from './flush-deletions';

export function useFlushDeletions(queryClient: QueryClient): void {
  useEffect(() => {
    const flush = () => {
      const sent = flushDeletions();
      if (sent.length > 0) {
        void Promise.allSettled(sent).then(() => queryClient.invalidateQueries());
      }
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [queryClient]);
}
