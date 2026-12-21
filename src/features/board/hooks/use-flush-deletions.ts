import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { flushDeletions } from '../lib/flush-deletions';

export function useFlushDeletions(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    const flush = () => {
      const sent = flushDeletions();
      // Only matters if the browser restores this page later.
      if (sent.length > 0) {
        void Promise.allSettled(sent).then(() => queryClient.invalidateQueries());
      }
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [queryClient]);
}
