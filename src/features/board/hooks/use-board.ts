import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { categoryDeletions } from '@/features/categories/lib/category-deletions';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { useDeferredDeletions } from '@/lib/use-deferred-deletions';
import { removeCategories, removeTickets } from '../lib/board-operations';
import { applyOperation } from '../lib/pending-operations';
import { ticketDeletions } from '../lib/ticket-deletions';
import { boardKeys } from './board-keys';
import { usePendingOperations } from './use-pending-operations';

export function useBoard() {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: boardKeys.all,
    queryFn: ({ signal }) => unwrap(api.GET('/board', { signal })),
  });
  const operations = usePendingOperations();
  const deletedTickets = useDeferredDeletions(ticketDeletions);
  const deletedCategories = useDeferredDeletions(categoryDeletions);

  /** What the server holds, or will once the pending writes are done. */
  const serverBoard = useMemo(
    () => data && operations.reduce(applyOperation, data),
    [data, operations],
  );
  /** What the user sees: without the deletions that can still be undone. */
  const board = useMemo(
    () =>
      serverBoard &&
      removeCategories(removeTickets(serverBoard, deletedTickets), deletedCategories),
    [serverBoard, deletedTickets, deletedCategories],
  );

  return { board, serverBoard, isError, isFetching, refetch };
}
