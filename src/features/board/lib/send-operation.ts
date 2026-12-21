import { api } from '@/lib/api/client';
import { ApiError, unwrap } from '@/lib/api/unwrap';
import { rememberCreatedId, type BoardOperation } from './pending-operations';

export async function sendOperation(operation: BoardOperation): Promise<void> {
  switch (operation.type) {
    case 'create-ticket': {
      const { id } = await unwrap(api.POST('/tickets', { body: operation.input }));
      rememberCreatedId(operation.temporaryId, id);
      return;
    }
    case 'update-ticket':
      return unwrap(
        api.PATCH('/tickets/{id}', {
          params: { path: { id: operation.id } },
          body: operation.input,
        }),
      );
    case 'move-ticket':
      return unwrap(
        api.PATCH('/tickets/{id}/move', {
          params: { path: { id: operation.id } },
          body: operation.input,
        }),
      );
    case 'delete-ticket':
      return sendTicketDeletion(operation.id);
    case 'update-category':
      return unwrap(
        api.PATCH('/categories/{id}', {
          params: { path: { id: operation.id } },
          body: operation.input,
        }),
      );
    case 'delete-category':
      return sendCategoryDeletion(operation.id);
  }
}

/** `keepalive` lets the request finish when the page is closing. */
export async function sendTicketDeletion(id: string): Promise<void> {
  await ignoreNotFound(
    unwrap(api.DELETE('/tickets/{id}', { params: { path: { id } }, keepalive: true })),
  );
}

export async function sendCategoryDeletion(id: string): Promise<void> {
  await ignoreNotFound(
    unwrap(api.DELETE('/categories/{id}', { params: { path: { id } }, keepalive: true })),
  );
}

/** Already deleted, by the other half of the couple for instance: that is what was asked. */
async function ignoreNotFound(deletion: Promise<void>): Promise<void> {
  try {
    await deletion;
  } catch (error) {
    if (!(error instanceof ApiError && error.code.endsWith('.NOT_FOUND'))) throw error;
  }
}
