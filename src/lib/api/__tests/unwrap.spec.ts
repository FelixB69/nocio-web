import { describe, expect, it } from 'vitest';
import { UNKNOWN_ERROR } from '../error-messages';
import { unwrap } from '../unwrap';

const response = (status: number) => new Response(null, { status });

describe('unwrap', () => {
  it('should return the data, given a success', async () => {
    const result = await unwrap(Promise.resolve({ data: { id: '1' }, response: response(201) }));

    expect(result).toEqual({ id: '1' });
  });

  it('should translate the error, given a known code', async () => {
    const error = { code: 'TICKET.NOT_FOUND', message: 'Ticket not found' };

    const result = unwrap(Promise.resolve({ error, response: response(404) }));

    await expect(result).rejects.toMatchObject({
      code: 'TICKET.NOT_FOUND',
      message: "Ce ticket n'existe plus.",
    });
  });

  it('should never show English, given an unknown code', async () => {
    const error = { code: 'SOMETHING.NEW', message: 'Something new' };

    const result = unwrap(Promise.resolve({ error, response: response(400) }));

    await expect(result).rejects.toMatchObject({ code: 'SOMETHING.NEW', message: UNKNOWN_ERROR });
  });

  it('should say that the server is unreachable, given a network failure', async () => {
    const result = unwrap(Promise.reject(new TypeError('Failed to fetch')));

    await expect(result).rejects.toMatchObject({ code: 'NETWORK' });
  });

  it('should stay readable, given an unexpected body', async () => {
    const result = unwrap(Promise.resolve({ error: '<html>', response: response(502) }));

    await expect(result).rejects.toMatchObject({ code: 'UNKNOWN' });
  });

  it('should let a cancellation through, given an aborted request', async () => {
    const abort = new DOMException('Aborted', 'AbortError');

    await expect(unwrap(Promise.reject(abort))).rejects.toBe(abort);
  });
});
