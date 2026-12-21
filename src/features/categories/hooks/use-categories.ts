import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { usePendingOperations } from '@/features/board/hooks/use-pending-operations';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { useDeferredDeletions } from '@/lib/use-deferred-deletions';
import { applyToCategories } from '../lib/categories';
import { categoryDeletions } from '../lib/category-deletions';
import { categoryKeys } from './category-keys';

/** Sorted by name. Undefined until loaded. */
export function useCategories() {
  const { data, isError } = useQuery({
    queryKey: categoryKeys.all,
    queryFn: ({ signal }) => unwrap(api.GET('/categories', { signal })),
  });
  const operations = usePendingOperations();
  const deleted = useDeferredDeletions(categoryDeletions);

  const categories = useMemo(
    () => data && operations.reduce(applyToCategories, data).filter(({ id }) => !deleted.has(id)),
    [data, operations, deleted],
  );
  return { categories, isError };
}
