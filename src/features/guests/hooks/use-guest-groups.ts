import { useMutationState, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { useDeferredDeletions } from '@/lib/use-deferred-deletions';
import { guestDeletions } from '../lib/guest-deletions';
import { applyAnswers, type GroupAnswers } from '../lib/guests';
import { guestKeys } from './guest-keys';

export function useGuestGroups() {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: guestKeys.all,
    queryFn: ({ signal }) => unwrap(api.GET('/guest-groups', { signal })),
  });
  const answers = useMutationState({
    filters: { mutationKey: guestKeys.answers, status: 'pending' },
    select: (mutation) => mutation.state.variables as GroupAnswers,
  });
  const deleted = useDeferredDeletions(guestDeletions);

  const groups = useMemo(
    () => data && answers.reduce(applyAnswers, data).filter(({ id }) => !deleted.has(id)),
    [data, answers, deleted],
  );

  return { groups, isError, isFetching, refetch };
}
