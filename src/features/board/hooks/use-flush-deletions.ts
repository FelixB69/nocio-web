import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { sendTicketDeletion } from '../lib/send-operation';
import { ticketDeletions } from '../lib/ticket-deletions';
import { boardKeys } from './board-keys';

/** Leaving the page within the undo delay must not cancel the deletion. */
export function useFlushDeletions(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    const flush = () => {
      const sent = ticketDeletions
        .flush()
        .map((id) => sendTicketDeletion(id).finally(() => ticketDeletions.settle(id)));
      // Only matters if the browser restores this page later.
      if (sent.length > 0) {
        void Promise.allSettled(sent).then(() =>
          queryClient.invalidateQueries({ queryKey: boardKeys.all }),
        );
      }
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [queryClient]);
}
