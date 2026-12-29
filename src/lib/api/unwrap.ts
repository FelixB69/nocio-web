import { errorMessage } from './error-messages';
import type { components } from './schema';

export class ApiError extends Error {
  constructor(readonly code: string) {
    super(errorMessage(code));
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
    throw new ApiError('NETWORK');
  }

  if (result.response.ok) return result.data as T;
  throw new ApiError(isErrorResponse(result.error) ? result.error.code : 'UNKNOWN');
}

export async function ignoreNotFound(deletion: Promise<void>): Promise<void> {
  try {
    await deletion;
  } catch (error) {
    if (!(error instanceof ApiError && error.code.endsWith('.NOT_FOUND'))) throw error;
  }
}

function isErrorResponse(error: unknown): error is components['schemas']['ErrorResponse'] {
  return typeof error === 'object' && error !== null && 'code' in error && 'message' in error;
}
