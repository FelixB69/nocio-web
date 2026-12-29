import { api } from '@/lib/api/client';
import { ignoreNotFound, unwrap } from '@/lib/api/unwrap';
import { createDeletions } from '@/lib/flush-deletions';

export const sendTableDeletion = (id: string): Promise<void> =>
  ignoreNotFound(unwrap(api.DELETE('/tables/{id}', { params: { path: { id } }, keepalive: true })));

export const tableDeletions = createDeletions(sendTableDeletion);
