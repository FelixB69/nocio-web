import type { components } from './schema';

export const NETWORK_ERROR = 'Nocio ne répond pas. Vérifiez votre connexion, puis réessayez.';
export const UNKNOWN_ERROR = 'Le problème vient de Nocio, pas de vous. Réessayez dans un instant.';

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const isUnauthenticated = (error: unknown): boolean =>
  error instanceof ApiError && error.code === 'AUTH.UNAUTHENTICATED';

interface ApiResult<T> {
  readonly data?: T;
  readonly error?: unknown;
  readonly response: Response;
}

export async function unwrap<T>(request: Promise<ApiResult<T>>): Promise<T> {
  let result: ApiResult<T>;
  try {
    result = await request;
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError('NETWORK', NETWORK_ERROR);
  }

  if (result.response.ok) return result.data as T;
  if (isErrorResponse(result.error)) {
    throw new ApiError(result.error.code, result.error.message);
  }
  throw new ApiError('UNKNOWN', UNKNOWN_ERROR);
}

function isErrorResponse(error: unknown): error is components['schemas']['ErrorResponse'] {
  return typeof error === 'object' && error !== null && 'code' in error && 'message' in error;
}
