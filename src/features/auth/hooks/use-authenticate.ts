import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { authClient } from '../lib/auth-client';
import { unwrapAuth } from '../lib/auth-errors';
import type { CredentialsValues } from '../schemas/credentials.schema';

export type AuthMode = 'sign-in' | 'sign-up';

export function useAuthenticate(mode: AuthMode) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useCallback(
    async ({ name, email, password }: CredentialsValues) => {
      await unwrapAuth(
        mode === 'sign-up'
          ? authClient.signUp.email({ name, email, password })
          : authClient.signIn.email({ email, password }),
      );
      // The cache may hold the board of someone whose session expired.
      queryClient.clear();
      router.replace('/');
    },
    [mode, queryClient, router],
  );
}
