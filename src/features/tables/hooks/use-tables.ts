import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { useDeferredDeletions } from '@/lib/use-deferred-deletions';
import { tableDeletions } from '../lib/table-deletions';
import { tableKeys } from './table-keys';

export function useTables() {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: tableKeys.all,
    queryFn: ({ signal }) => unwrap(api.GET('/tables', { signal })),
  });
  const deleted = useDeferredDeletions(tableDeletions);

  const tables = useMemo(() => data?.filter(({ id }) => !deleted.has(id)), [data, deleted]);

  return { tables, isError, isFetching, refetch };
}
