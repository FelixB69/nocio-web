import { api } from '@/lib/api/client';
import { ignoreNotFound, unwrap } from '@/lib/api/unwrap';
import { createDeletions } from '@/lib/flush-deletions';
import { parseQuoteDeletionKey } from './pending-changes';

export const sendBudgetItemDeletion = (id: string): Promise<void> =>
  ignoreNotFound(
    unwrap(api.DELETE('/budget-items/{id}', { params: { path: { id } }, keepalive: true })),
  );

export function sendQuoteDeletion(key: string): Promise<void> {
  const { itemId, quoteId } = parseQuoteDeletionKey(key);
  return ignoreNotFound(
    unwrap(
      api.DELETE('/budget-items/{id}/quotes/{quoteId}', {
        params: { path: { id: itemId, quoteId } },
        keepalive: true,
      }),
    ),
  );
}

export const budgetItemDeletions = createDeletions(sendBudgetItemDeletion);
export const quoteDeletions = createDeletions(sendQuoteDeletion);
