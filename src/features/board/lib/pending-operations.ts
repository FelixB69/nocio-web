import type {
  Board,
  Category,
  CreateTicketInput,
  MoveTicketInput,
  UpdateTicketInput,
} from '@/lib/api/types';
import { addTicket, findTicket, moveTicket, removeTickets, updateTicket } from './board-operations';

/** A write sent to the API, with what the board needs to show its result before the answer. */
export type BoardOperation =
  | {
      readonly type: 'create-ticket';
      /** Stands for the real id until the API gives one. */
      readonly temporaryId: string;
      readonly input: CreateTicketInput;
      readonly category: Category | null;
    }
  | {
      readonly type: 'update-ticket';
      readonly id: string;
      readonly input: UpdateTicketInput;
      readonly category?: Category | null;
    }
  | { readonly type: 'move-ticket'; readonly id: string; readonly input: MoveTicketInput }
  | { readonly type: 'delete-ticket'; readonly id: string };

const TEMPORARY_PREFIX = 'temporary-';
const createdIds = new Map<string, string>();

export const newTemporaryId = () => `${TEMPORARY_PREFIX}${crypto.randomUUID()}`;
/** The API does not know this ticket yet: it cannot be moved, edited or deleted. */
export const isTemporary = (id: string) => id.startsWith(TEMPORARY_PREFIX);

/** From now on the operation designates the real ticket, so it never shows twice. */
export const rememberCreatedId = (temporaryId: string, id: string) =>
  createdIds.set(temporaryId, id);

export function applyOperation(board: Board, operation: BoardOperation): Board {
  switch (operation.type) {
    case 'create-ticket': {
      const { temporaryId, input, category } = operation;
      return addTicket(board, {
        id: createdIds.get(temporaryId) ?? temporaryId,
        title: input.title,
        description: input.description ?? null,
        category,
      });
    }
    case 'update-ticket': {
      const { id, input, category } = operation;
      return updateTicket(board, id, {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && { description: input.description }),
        ...(category !== undefined && { category }),
      });
    }
    case 'move-ticket':
      return findTicket(board, operation.id)
        ? moveTicket(board, operation.id, operation.input)
        : board;
    case 'delete-ticket':
      return removeTickets(board, new Set([operation.id]));
  }
}
