import { useMutation, useQueryClient } from '@tanstack/react-query';
import { meKeys } from '@/features/auth/hooks/me-keys';
import { api } from '@/lib/api/client';
import type { UpdateWeddingInput, Wedding } from '@/lib/api/types';
import { unwrap } from '@/lib/api/unwrap';
import { weddingKeys } from './wedding-keys';

export function useWeddingActions() {
  const queryClient = useQueryClient();
  // The wedding of the user decides which screen is shown.
  const onSettled = () => queryClient.invalidateQueries({ queryKey: meKeys.all });

  const create = useMutation({ mutationFn: () => unwrap(api.POST('/wedding')), onSettled });
  const join = useMutation({
    mutationFn: (invitationCode: string) =>
      unwrap(api.POST('/wedding/join', { body: { invitationCode } })),
    onSettled,
  });

  const update = useMutation({
    mutationFn: (input: UpdateWeddingInput) => unwrap(api.PATCH('/wedding', { body: input })),
    onSuccess: async (_, input) => {
      await queryClient.cancelQueries({ queryKey: weddingKeys.all });
      queryClient.setQueryData<Wedding>(
        weddingKeys.all,
        (wedding) => wedding && { ...wedding, ...input },
      );
    },
  });

  return { create, join, update };
}
