import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { ApiError } from '@/lib/api/unwrap';
import { authClient } from '../lib/auth-client';
import { unwrapAuth } from '../lib/auth-errors';
import type { CredentialsValues } from '../schemas/credentials.schema';

export type AuthMode = 'sign-in' | 'sign-up';

type AuthOutcome = 'signed-in' | 'unconfirmed-email';

export function useAuthenticate(mode: AuthMode) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useCallback(
    async ({ name, email, password }: CredentialsValues): Promise<AuthOutcome> => {
      if (mode === 'sign-up') {
        await unwrapAuth(authClient.signUp.email({ name, email, password }));
        return 'unconfirmed-email';
      }

      try {
        await unwrapAuth(authClient.signIn.email({ email, password }));
      } catch (error) {
        if (error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED') {
          return 'unconfirmed-email';
        }
        throw error;
      }
      // The cache may hold the board of someone whose session expired.
      queryClient.clear();
      router.replace('/');
      return 'signed-in';
    },
    [mode, queryClient, router],
  );
}
