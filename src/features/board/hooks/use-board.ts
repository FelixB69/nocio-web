import { useMutationState, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { useDeferredDeletions } from '@/lib/use-deferred-deletions';
import { removeTickets } from '../lib/board-operations';
import { applyOperation, type BoardOperation } from '../lib/pending-operations';
import { ticketDeletions } from '../lib/ticket-deletions';
import { boardKeys } from './board-keys';

export function useBoard() {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: boardKeys.all,
    queryFn: ({ signal }) => unwrap(api.GET('/board', { signal })),
  });
  const operations = useMutationState({
    filters: { mutationKey: boardKeys.writes, status: 'pending' },
    select: (mutation) => mutation.state.variables as BoardOperation,
  });
  const deletedTickets = useDeferredDeletions(ticketDeletions);

  /** What the server holds, or will once the pending writes are done. */
  const serverBoard = useMemo(
    () => data && operations.reduce(applyOperation, data),
    [data, operations],
  );
  const board = useMemo(
    () => serverBoard && removeTickets(serverBoard, deletedTickets),
    [serverBoard, deletedTickets],
  );

  return { board, serverBoard, isError, isFetching, refetch };
}
