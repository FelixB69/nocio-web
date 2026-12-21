import { useMutation, useQueryClient } from '@tanstack/react-query';
import { meKeys } from '@/features/auth/hooks/me-keys';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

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

  return { create, join };
}
