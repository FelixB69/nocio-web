export const UNDO_DELAY_MS = 5_000;

export type DeletionState = 'scheduled' | 'sent';

/**
 * Items the user deleted and that the interface already hides. The request leaves only after the
 * delay, so that an undo costs nothing. Works with `useSyncExternalStore`.
 */
export class DeferredDeletions {
  private items: ReadonlyMap<string, DeletionState> = new Map();
  private readonly waiting = new Map<
    string,
    { timer: ReturnType<typeof setTimeout>; send: () => void }
  >();
  private readonly listeners = new Set<() => void>();

  constructor(private readonly delay = UNDO_DELAY_MS) {}

  schedule(id: string, send: () => void): void {
    this.stopWaiting(id);
    this.waiting.set(id, { timer: setTimeout(() => this.sendNow(id), this.delay), send });
    this.update((items) => items.set(id, 'scheduled'));
  }

  /** Does not wait for the end of the delay. */
  sendNow(id: string): void {
    const send = this.waiting.get(id)?.send;
    if (!send) return;
    this.markSent(id);
    send();
  }

  undo(id: string): void {
    if (this.items.get(id) === 'scheduled') this.settle(id);
  }

  /** The API answered: the item is gone from the data, or must show again. */
  settle(id: string): void {
    this.stopWaiting(id);
    if (this.items.has(id)) this.update((items) => items.delete(id));
  }

  /** Marks what is still waiting as sent and returns it: the caller must send it now. */
  flush(): string[] {
    const ids = [...this.waiting.keys()];
    ids.forEach((id) => this.markSent(id));
    return ids;
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  readonly getSnapshot = (): ReadonlyMap<string, DeletionState> => this.items;

  private markSent(id: string): void {
    this.stopWaiting(id);
    this.update((items) => items.set(id, 'sent'));
  }

  private stopWaiting(id: string): void {
    clearTimeout(this.waiting.get(id)?.timer);
    this.waiting.delete(id);
  }

  private update(change: (items: Map<string, DeletionState>) => void): void {
    const items = new Map(this.items);
    change(items);
    this.items = items;
    this.listeners.forEach((listener) => listener());
  }
}
