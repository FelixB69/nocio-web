import { ApiError } from '@/lib/api/unwrap';

interface AuthResult {
  readonly error: { readonly code?: string; readonly status?: number } | null;
}

const EMAIL_TAKEN = 'Un compte existe déjà avec cet email.';

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Email ou mot de passe incorrect.',
  INVALID_EMAIL: "Cet email n'est pas valide.",
  USER_ALREADY_EXISTS: EMAIL_TAKEN,
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: EMAIL_TAKEN,
  PASSWORD_TOO_SHORT: 'Ce mot de passe est trop court.',
  PASSWORD_TOO_LONG: 'Ce mot de passe est trop long.',
};

export async function unwrapAuth(request: Promise<AuthResult>): Promise<void> {
  let result: AuthResult;
  try {
    result = await request;
  } catch {
    throw new ApiError('NETWORK', 'Le serveur est injoignable.');
  }
  if (!result.error) return;

  const { code = 'UNKNOWN', status } = result.error;
  if (status === 429) {
    throw new ApiError(code, 'Trop de tentatives. Patientez un instant avant de réessayer.');
  }
  throw new ApiError(code, MESSAGES[code] ?? 'Une erreur est survenue.');
}
