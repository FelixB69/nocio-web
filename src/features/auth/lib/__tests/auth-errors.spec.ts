import { describe, expect, it } from 'vitest';
import { UNKNOWN_ERROR } from '@/lib/api/error-messages';
import { unwrapAuth } from '../auth-errors';

describe('unwrapAuth', () => {
  it('should resolve, given a success', async () => {
    await expect(unwrapAuth(Promise.resolve({ error: null }))).resolves.toBeUndefined();
  });

  it('should translate the error, given a known code', async () => {
    const error = { code: 'INVALID_EMAIL_OR_PASSWORD', message: 'Invalid email or password' };

    const result = unwrapAuth(Promise.resolve({ error }));

    await expect(result).rejects.toMatchObject({ message: 'Email ou mot de passe incorrect.' });
  });

  it('should ask to wait, given too many attempts', async () => {
    const result = unwrapAuth(Promise.resolve({ error: { status: 429 } }));

    await expect(result).rejects.toMatchObject({ message: expect.stringContaining('Patientez') });
  });

  it('should never show English, given an unknown code', async () => {
    const error = { code: 'SOMETHING_NEW', message: 'Something new' };

    const result = unwrapAuth(Promise.resolve({ error }));

    await expect(result).rejects.toMatchObject({ message: UNKNOWN_ERROR });
  });

  it('should say that the server is unreachable, given a network failure', async () => {
    const result = unwrapAuth(Promise.reject(new TypeError('Failed to fetch')));

    await expect(result).rejects.toMatchObject({ code: 'NETWORK' });
  });
});
