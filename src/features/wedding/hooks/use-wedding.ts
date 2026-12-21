import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { weddingKeys } from './wedding-keys';

export function useWedding() {
  return useQuery({
    queryKey: weddingKeys.all,
    queryFn: ({ signal }) => unwrap(api.GET('/wedding', { signal })),
  });
}
