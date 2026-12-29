import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authClient } from '../lib/auth-client';
import { unwrapAuth } from '../lib/auth-errors';

export function useResendConfirmation(email: string) {
  const { mutate, isPending } = useMutation({
    mutationFn: () => unwrapAuth(authClient.sendVerificationEmail({ email })),
    onSuccess: () => toast.success('Email renvoyé'),
    onError: (error) => toast.error("L'email n'a pas été renvoyé", { description: error.message }),
  });

  return { resend: () => mutate(), isPending };
}
