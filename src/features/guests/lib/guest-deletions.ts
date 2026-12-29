import { api } from '@/lib/api/client';
import { ignoreNotFound, unwrap } from '@/lib/api/unwrap';
import { createDeletions } from '@/lib/flush-deletions';

export const sendGuestGroupDeletion = (id: string): Promise<void> =>
  ignoreNotFound(
    unwrap(api.DELETE('/guest-groups/{id}', { params: { path: { id } }, keepalive: true })),
  );

export const guestDeletions = createDeletions(sendGuestGroupDeletion);
