import { useMutationState, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { useDeferredDeletions } from '@/lib/use-deferred-deletions';
import { budgetItemDeletions, quoteDeletions } from '../lib/budget-deletions';
import { applySelection, hideDeletedQuotes, type QuoteSelection } from '../lib/pending-changes';
import { budgetKeys } from './budget-keys';

export function useBudgetItems() {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: budgetKeys.all,
    queryFn: ({ signal }) => unwrap(api.GET('/budget-items', { signal })),
  });
  const selections = useMutationState({
    filters: { mutationKey: budgetKeys.selections, status: 'pending' },
    select: (mutation) => mutation.state.variables as QuoteSelection,
  });
  const deletedItems = useDeferredDeletions(budgetItemDeletions);
  const deletedQuotes = useDeferredDeletions(quoteDeletions);

  const items = useMemo(
    () =>
      data &&
      selections
        .reduce(applySelection, data)
        .filter(({ id }) => !deletedItems.has(id))
        .map((item) => hideDeletedQuotes(item, deletedQuotes)),
    [data, selections, deletedItems, deletedQuotes],
  );

  return { items, isError, isFetching, refetch };
}
