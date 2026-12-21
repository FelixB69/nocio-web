import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Board } from '@/lib/api/types';
import { applyOperation, type BoardOperation } from '../lib/pending-operations';
import { sendOperation } from '../lib/send-operation';
import { ticketDeletions } from '../lib/ticket-deletions';
import { boardKeys } from './board-keys';

const FAILURES: Record<BoardOperation['type'], string> = {
  'create-ticket': "Le ticket n'a pas été créé",
  'update-ticket': "Le ticket n'a pas été modifié",
  'move-ticket': "Le ticket n'a pas été déplacé",
  'delete-ticket': "Le ticket n'a pas été supprimé",
};

/**
 * Sends the writes one after the other, in the order the user made them.
 *
 * The cache only ever holds what the API confirmed. `useBoard` replays the pending operations on
 * top of it: a failed one simply stops being replayed, whatever happened meanwhile.
 */
export function useBoardWrite() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: boardKeys.writes,
    scope: { id: 'board-writes' },
    mutationFn: sendOperation,
    onSuccess: async (_, operation) => {
      // A refetch started before this write would bring the old state back.
      await queryClient.cancelQueries({ queryKey: boardKeys.all });
      queryClient.setQueryData<Board>(
        boardKeys.all,
        (board) => board && applyOperation(board, operation),
      );
    },
    onError: (error, operation) => {
      const canRetry = operation.type === 'create-ticket' || operation.type === 'update-ticket';
      toast.error(FAILURES[operation.type], {
        description: error.message,
        // What was typed must not be lost.
        ...(canRetry && {
          duration: 15_000,
          action: { label: 'Réessayer', onClick: () => mutation.mutate(operation) },
        }),
      });
    },
    onSettled: (_data, _error, operation) => {
      if (operation.type === 'delete-ticket') ticketDeletions.settle(operation.id);
      const isLast = queryClient.isMutating({ mutationKey: boardKeys.writes }) === 1;
      if (isLast) void queryClient.invalidateQueries({ queryKey: boardKeys.all });
    },
  });

  return mutation.mutate;
}
