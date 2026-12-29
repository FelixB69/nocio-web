import { ApiError, NETWORK_ERROR, UNKNOWN_ERROR } from '@/lib/api/unwrap';

interface AuthResult {
  readonly error: { readonly code?: string; readonly status?: number } | null;
}

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Email ou mot de passe incorrect.',
  INVALID_EMAIL: "Cet email n'est pas valide.",
  PASSWORD_TOO_SHORT: 'Ce mot de passe est trop court.',
  PASSWORD_TOO_LONG: 'Ce mot de passe est trop long.',
  INVALID_TOKEN: "Ce lien n'est plus valable. Demandez-en un nouveau.",
};

export async function unwrapAuth(request: Promise<AuthResult>): Promise<void> {
  let result: AuthResult;
  try {
    result = await request;
  } catch {
    throw new ApiError('NETWORK', NETWORK_ERROR);
  }
  if (!result.error) return;

  const { code = 'UNKNOWN', status } = result.error;
  if (status === 429) {
    throw new ApiError(code, 'Trop de tentatives. Patientez un instant avant de réessayer.');
  }
  throw new ApiError(code, MESSAGES[code] ?? UNKNOWN_ERROR);
}
