import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UNDO_DELAY_MS } from '../deferred-deletions';
import { createDeletions, flushDeletions } from '../flush-deletions';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('flushDeletions', () => {
  it('should send what is waiting in every list, given several lists', async () => {
    const [sendTicket, sendGuest] = [vi.fn(async () => {}), vi.fn(async () => {})];
    const [tickets, guests] = [createDeletions(sendTicket), createDeletions(sendGuest)];
    const later = vi.fn();
    tickets.schedule('ticket', later);
    guests.schedule('guest', later);

    await Promise.all(flushDeletions());
    vi.advanceTimersByTime(UNDO_DELAY_MS);

    expect(sendTicket).toHaveBeenCalledExactlyOnceWith('ticket');
    expect(sendGuest).toHaveBeenCalledExactlyOnceWith('guest');
    expect(later).not.toHaveBeenCalled();
    expect(tickets.getSnapshot().size + guests.getSnapshot().size).toBe(0);
  });

  it('should show the item again, given a deletion that fails', async () => {
    const deletions = createDeletions(() => Promise.reject(new Error('offline')));
    deletions.schedule('ticket', vi.fn());

    const results = await Promise.allSettled(flushDeletions());

    expect(results.map(({ status }) => status)).toEqual(['rejected']);
    expect(deletions.getSnapshot().size).toBe(0);
  });
});
