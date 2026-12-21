import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { boardKeys } from '@/features/board/hooks/board-keys';
import { flushDeletions } from '@/features/board/lib/flush-deletions';
import { authClient } from '../lib/auth-client';
import { unwrapAuth } from '../lib/auth-errors';

export function useSignOut() {
  const { mutate, isPending } = useMutation({
    // Waits for the board writes still in the queue: they need the session.
    scope: boardKeys.writeScope,
    mutationFn: async () => {
      await Promise.allSettled(flushDeletions());
      await unwrapAuth(authClient.signOut());
    },
    // A full page load, so that nothing of this account stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    onSuccess: () => window.location.assign('/connexion'),
    onError: (error) =>
      toast.error("La déconnexion n'a pas abouti", { description: error.message }),
  });

  return { signOut: () => mutate(), isPending };
}
