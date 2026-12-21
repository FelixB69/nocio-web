export const UNDO_DELAY_MS = 5_000;

export type DeletionState = 'scheduled' | 'sent';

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

  sendNow(id: string): void {
    const send = this.waiting.get(id)?.send;
    if (!send) return;
    this.markSent(id);
    send();
  }

  undo(id: string): void {
    if (this.items.get(id) === 'scheduled') this.settle(id);
  }

  settle(id: string): void {
    this.stopWaiting(id);
    if (this.items.has(id)) this.update((items) => items.delete(id));
  }

  /** Sends nothing: the caller must send the returned ids. */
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
