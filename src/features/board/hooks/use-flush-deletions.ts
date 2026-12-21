import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { categoryDeletions } from '@/features/categories/lib/category-deletions';
import type { DeferredDeletions } from '@/lib/deferred-deletions';
import { sendCategoryDeletion, sendTicketDeletion } from '../lib/send-operation';
import { ticketDeletions } from '../lib/ticket-deletions';

/** Leaving the page within the undo delay must not cancel the deletion. */
export function useFlushDeletions(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    const flush = () => {
      const sent = [
        ...sendWaiting(ticketDeletions, sendTicketDeletion),
        ...sendWaiting(categoryDeletions, sendCategoryDeletion),
      ];
      // Only matters if the browser restores this page later.
      if (sent.length > 0) {
        void Promise.allSettled(sent).then(() => queryClient.invalidateQueries());
      }
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [queryClient]);
}

const sendWaiting = (deletions: DeferredDeletions, send: (id: string) => Promise<void>) =>
  deletions.flush().map((id) => send(id).finally(() => deletions.settle(id)));
