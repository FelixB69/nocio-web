import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { flushDeletions } from '@/lib/flush-deletions';
import { writeScope } from '@/lib/write-scope';
import { authClient } from '../lib/auth-client';
import { unwrapAuth } from '../lib/auth-errors';

export function useSignOut() {
  const { mutate, isPending } = useMutation({
    scope: writeScope,
    mutationFn: async () => {
      await Promise.allSettled(flushDeletions());
      await unwrapAuth(authClient.signOut());
    },
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    onSuccess: () => window.location.assign('/connexion'),
    onError: (error) =>
      toast.error("La déconnexion n'a pas abouti", { description: error.message }),
  });

  return { signOut: () => mutate(), isPending };
}
