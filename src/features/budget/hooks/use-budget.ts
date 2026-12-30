import { useMemo } from 'react';
import { useGuestGroups } from '@/features/guests/hooks/use-guest-groups';
import { useWedding } from '@/features/wedding/hooks/use-wedding';
import { countExpectedPeople, describeExpectedPeople, totalForecast } from '../lib/forecast';
import { useBudgetItems } from './use-budget-items';

export function useBudget() {
  const { items, ...itemsQuery } = useBudgetItems();
  const { groups, ...groupsQuery } = useGuestGroups();
  const { data: wedding, ...weddingQuery } = useWedding();

  const budget = useMemo(() => {
    if (!items || !groups || !wedding) return undefined;
    const people = countExpectedPeople(groups);
    return {
      items,
      people,
      peopleDetail: describeExpectedPeople(groups),
      maxBudgetInCents: wedding.maxBudgetInCents,
      ...totalForecast(items, people),
    };
  }, [items, groups, wedding]);

  const queries = [itemsQuery, groupsQuery, weddingQuery];
  return {
    budget,
    isError: queries.some(({ isError }) => isError),
    isFetching: queries.some(({ isFetching }) => isFetching),
    refetch: () => Promise.all(queries.map(({ refetch }) => refetch())),
  };
}
