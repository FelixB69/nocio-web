import { ApiError } from '@/lib/api/unwrap';

interface AuthResult {
  readonly error: { readonly code?: string; readonly status?: number } | null;
}

export async function unwrapAuth(request: Promise<AuthResult>): Promise<void> {
  let result: AuthResult;
  try {
    result = await request;
  } catch {
    throw new ApiError('NETWORK');
  }
  if (!result.error) return;

  const { code = 'UNKNOWN', status } = result.error;
  throw new ApiError(status === 429 ? 'TOO_MANY_REQUESTS' : code);
}
