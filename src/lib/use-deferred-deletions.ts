import { useMemo, useSyncExternalStore } from 'react';
import type { DeferredDeletions } from './deferred-deletions';

export function useDeferredDeletions(deletions: DeferredDeletions): ReadonlySet<string> {
  const items = useSyncExternalStore(
    deletions.subscribe,
    deletions.getSnapshot,
    deletions.getSnapshot,
  );
  return useMemo(() => new Set(items.keys()), [items]);
}
