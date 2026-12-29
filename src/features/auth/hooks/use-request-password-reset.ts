import { useMutation } from '@tanstack/react-query';
import { authClient } from '../lib/auth-client';
import { unwrapAuth } from '../lib/auth-errors';

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (email: string) => unwrapAuth(authClient.requestPasswordReset({ email })),
  });
}
