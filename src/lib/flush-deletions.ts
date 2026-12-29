import { DeferredDeletions } from './deferred-deletions';

type SendDeletion = (id: string) => Promise<void>;

const lists = new Map<DeferredDeletions, SendDeletion>();

export function createDeletions(send: SendDeletion): DeferredDeletions {
  const deletions = new DeferredDeletions();
  lists.set(deletions, send);
  return deletions;
}

export const flushDeletions = (): Promise<void>[] =>
  [...lists].flatMap(([deletions, send]) =>
    deletions.flush().map((id) => send(id).finally(() => deletions.settle(id))),
  );
