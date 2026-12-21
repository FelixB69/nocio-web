import type { components } from './schema';

/** `message` is in French and can be shown as is. */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiResult<T> {
  readonly data?: T;
  readonly error?: unknown;
  readonly response: Response;
}

/** Turns an openapi-fetch result into its data, and any failure into an `ApiError`. */
export async function unwrap<T>(request: Promise<ApiResult<T>>): Promise<T> {
  let result: ApiResult<T>;
  try {
    result = await request;
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError('NETWORK', 'Le serveur est injoignable.');
  }

  if (result.response.ok) return result.data as T;
  if (isErrorResponse(result.error)) {
    throw new ApiError(result.error.code, result.error.message);
  }
  throw new ApiError('UNKNOWN', 'Une erreur inattendue est survenue.');
}

function isErrorResponse(error: unknown): error is components['schemas']['ErrorResponse'] {
  return typeof error === 'object' && error !== null && 'code' in error && 'message' in error;
}
