import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { categoryKeys } from '@/features/categories/hooks/category-keys';
import { applyToCategories } from '@/features/categories/lib/categories';
import { categoryDeletions } from '@/features/categories/lib/category-deletions';
import type { Board, Category } from '@/lib/api/types';
import { applyOperation, type BoardOperation } from '../lib/pending-operations';
import { sendOperation } from '../lib/send-operation';
import { ticketDeletions } from '../lib/ticket-deletions';
import { boardKeys } from './board-keys';

const FAILURES: Record<BoardOperation['type'], string> = {
  'create-ticket': "Le ticket n'a pas été créé",
  'update-ticket': "Le ticket n'a pas été modifié",
  'move-ticket': "Le ticket n'a pas été déplacé",
  'delete-ticket': "Le ticket n'a pas été supprimé",
  'update-category': "La catégorie n'a pas été modifiée",
  'delete-category': "La catégorie n'a pas été supprimée",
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
    scope: boardKeys.writeScope,
    mutationFn: sendOperation,
    onSuccess: async (_, operation) => {
      // A refetch started before this write would bring the old state back.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: boardKeys.all }),
        queryClient.cancelQueries({ queryKey: categoryKeys.all }),
      ]);
      queryClient.setQueryData<Board>(
        boardKeys.all,
        (board) => board && applyOperation(board, operation),
      );
      queryClient.setQueryData<Category[]>(
        categoryKeys.all,
        (categories) => categories && applyToCategories(categories, operation),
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
      if (operation.type === 'delete-category') categoryDeletions.settle(operation.id);
      const isLast = queryClient.isMutating({ mutationKey: boardKeys.writes }) === 1;
      if (isLast) {
        void queryClient.invalidateQueries({ queryKey: boardKeys.all });
        void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      }
    },
  });

  return mutation.mutate;
}
