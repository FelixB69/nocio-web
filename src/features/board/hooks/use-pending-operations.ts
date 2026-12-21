import { useMutationState } from '@tanstack/react-query';
import type { BoardOperation } from '../lib/pending-operations';
import { boardKeys } from './board-keys';

/** The writes the API has not confirmed yet, oldest first. */
export function usePendingOperations(): BoardOperation[] {
  return useMutationState({
    filters: { mutationKey: boardKeys.writes, status: 'pending' },
    select: (mutation) => mutation.state.variables as BoardOperation,
  });
}
