import { categoryDeletions } from '@/features/categories/lib/category-deletions';
import type { DeferredDeletions } from '@/lib/deferred-deletions';
import { sendCategoryDeletion, sendTicketDeletion } from './send-operation';
import { ticketDeletions } from './ticket-deletions';

export const flushDeletions = (): Promise<void>[] => [
  ...sendWaiting(ticketDeletions, sendTicketDeletion),
  ...sendWaiting(categoryDeletions, sendCategoryDeletion),
];

const sendWaiting = (deletions: DeferredDeletions, send: (id: string) => Promise<void>) =>
  deletions.flush().map((id) => send(id).finally(() => deletions.settle(id)));
