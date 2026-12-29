import { useMemo } from 'react';
import { useGuestGroups } from '@/features/guests/hooks/use-guest-groups';
import { groupsToSeat, joinGuests } from '../lib/seating-plan';
import { useTables } from './use-tables';

export function useSeatingPlan() {
  const { tables, ...tablesQuery } = useTables();
  const { groups, ...groupsQuery } = useGuestGroups();

  const plan = useMemo(
    () =>
      tables &&
      groups && {
        tables: joinGuests(tables, groups),
        groupsToSeat: groupsToSeat(groups, tables),
        hasGuests: groups.length > 0,
      },
    [tables, groups],
  );

  return {
    plan,
    isError: tablesQuery.isError || groupsQuery.isError,
    isFetching: tablesQuery.isFetching || groupsQuery.isFetching,
    refetch: () => Promise.all([tablesQuery.refetch(), groupsQuery.refetch()]),
  };
}
