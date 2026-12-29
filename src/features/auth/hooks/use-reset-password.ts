import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '../lib/auth-client';
import { unwrapAuth } from '../lib/auth-errors';

export function useResetPassword(token: string) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (newPassword: string) =>
      unwrapAuth(authClient.resetPassword({ token, newPassword })),
    onSuccess: () => {
      // The API has just closed every session, including the one of this browser.
      queryClient.clear();
      toast.success('Mot de passe changé', { description: 'Vous pouvez vous connecter.' });
      router.replace('/connexion');
    },
  });
}
