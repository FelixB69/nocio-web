import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { User } from '@/lib/api/types';
import { isUnauthenticated, unwrap } from '@/lib/api/unwrap';
import { meKeys } from './me-keys';

/** `data` is null when nobody is signed in, undefined while loading. */
export function useMe() {
  return useQuery({
    queryKey: meKeys.all,
    queryFn: async ({ signal }): Promise<User | null> => {
      try {
        return await unwrap(api.GET('/users/me', { signal }));
      } catch (error) {
        if (isUnauthenticated(error)) return null;
        throw error;
      }
    },
  });
}
