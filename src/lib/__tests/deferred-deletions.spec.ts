import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DeferredDeletions } from '../deferred-deletions';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('DeferredDeletions', () => {
  it('should hide the item at once and send after the delay, given a deletion', () => {
    const send = vi.fn();
    const deletions = new DeferredDeletions(5_000);

    deletions.schedule('a', send);

    expect(deletions.getSnapshot()).toEqual(new Map([['a', 'scheduled']]));
    vi.advanceTimersByTime(4_999);
    expect(send).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(send).toHaveBeenCalledOnce();
    expect(deletions.getSnapshot()).toEqual(new Map([['a', 'sent']]));
  });

  it('should show the item again and send nothing, given an undo', () => {
    const send = vi.fn();
    const deletions = new DeferredDeletions(5_000);
    deletions.schedule('a', send);

    deletions.undo('a');
    vi.advanceTimersByTime(10_000);

    expect(deletions.getSnapshot().size).toBe(0);
    expect(send).not.toHaveBeenCalled();
  });

  it('should ignore an undo, given a deletion already sent', () => {
    const deletions = new DeferredDeletions(5_000);
    deletions.schedule('a', vi.fn());
    vi.advanceTimersByTime(5_000);

    deletions.undo('a');

    expect(deletions.getSnapshot()).toEqual(new Map([['a', 'sent']]));
  });

  it('should send only what is still waiting, given a page being closed', () => {
    const [first, second] = [vi.fn(), vi.fn()];
    const deletions = new DeferredDeletions(5_000);
    deletions.schedule('a', first);
    vi.advanceTimersByTime(5_000);
    deletions.schedule('b', second);

    const flushed = deletions.flush();
    vi.advanceTimersByTime(10_000);

    expect(flushed).toEqual(['b']);
    expect(first).toHaveBeenCalledOnce();
    expect(second).not.toHaveBeenCalled();
  });

  it('should send at once and only once, given a deletion that cannot wait', () => {
    const send = vi.fn();
    const deletions = new DeferredDeletions(5_000);
    deletions.schedule('a', send);

    deletions.sendNow('a');
    vi.advanceTimersByTime(10_000);

    expect(send).toHaveBeenCalledOnce();
    expect(deletions.getSnapshot()).toEqual(new Map([['a', 'sent']]));
  });

  it('should give a new snapshot and notify, given each change only', () => {
    const listener = vi.fn();
    const deletions = new DeferredDeletions(5_000);
    deletions.subscribe(listener);
    const empty = deletions.getSnapshot();

    deletions.schedule('a', vi.fn());
    deletions.settle('a');
    deletions.settle('a');

    expect(listener).toHaveBeenCalledTimes(2);
    expect(deletions.getSnapshot()).not.toBe(empty);
  });
});
