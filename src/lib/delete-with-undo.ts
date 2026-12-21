import { toast } from 'sonner';
import type { DeferredDeletions } from './deferred-deletions';

interface Deletion {
  readonly deletions: DeferredDeletions;
  readonly id: string;
  readonly message: string;
  readonly description: string;
  readonly send: () => void;
}

/** Hides the item now and calls `send` after the delay, unless the user undoes it. */
export function deleteWithUndo({ deletions, id, message, description, send }: Deletion): void {
  // The toast closes with the request, not on its own timer: Sonner pauses that one on hover.
  const toastId = toast(message, {
    description,
    duration: Infinity,
    action: { label: 'Annuler', onClick: () => deletions.undo(id) },
  });
  deletions.schedule(id, () => {
    toast.dismiss(toastId);
    send();
  });
}
