import { useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import type { Board, Category, MoveTicketInput, Ticket, UpdateTicketInput } from '@/lib/api/types';
import { UNDO_DELAY_MS } from '@/lib/deferred-deletions';
import { deleteWithUndo } from '@/lib/delete-with-undo';
import { findTicket, ticketsOf, toServerPosition } from '../lib/board-operations';
import { newTemporaryId } from '../lib/pending-operations';
import { ticketDeletions } from '../lib/ticket-deletions';
import { useBoardWrite } from './use-board-write';

export interface TicketValues {
  readonly title: string;
  readonly description: string | null;
  readonly dueDate: string | null;
  readonly category: Category | null;
}

export function useTicketActions() {
  const write = useBoardWrite();

  const create = useCallback(
    ({ title, description, dueDate, category }: TicketValues) =>
      write({
        type: 'create-ticket',
        temporaryId: newTemporaryId(),
        input: { title, description, dueDate, categoryId: category?.id ?? null },
        category,
      }),
    [write],
  );

  const update = useCallback(
    (ticket: Ticket, { title, description, dueDate, category }: TicketValues) => {
      const categoryChanged = category?.id !== ticket.category?.id;
      const input: UpdateTicketInput = {
        ...(title !== ticket.title && { title }),
        ...(description !== ticket.description && { description }),
        ...(dueDate !== ticket.dueDate && { dueDate }),
        ...(categoryChanged && { categoryId: category?.id ?? null }),
      };
      if (Object.keys(input).length === 0) return;
      write({ type: 'update-ticket', id: ticket.id, input, ...(categoryChanged && { category }) });
    },
    [write],
  );

  const move = useCallback(
    (serverBoard: Board, visibleBoard: Board, id: string, target: MoveTicketInput) =>
      write({
        type: 'move-ticket',
        id,
        input: {
          status: target.status,
          position: toServerPosition(serverBoard, visibleBoard, id, target),
        },
      }),
    [write],
  );

  const complete = useCallback(
    (serverBoard: Board, { id, title, ...visible }: Ticket) => {
      const { status, position } = findTicket(serverBoard, id) ?? visible;
      const moveTo = (input: MoveTicketInput) => write({ type: 'move-ticket', id, input });

      moveTo({ status: 'DONE', position: ticketsOf(serverBoard, 'DONE').length });
      toast('Ticket réalisé', {
        description: title,
        duration: UNDO_DELAY_MS,
        action: { label: 'Annuler', onClick: () => moveTo({ status, position }) },
      });
    },
    [write],
  );

  const remove = useCallback(
    ({ id, title }: Ticket) =>
      deleteWithUndo({
        deletions: ticketDeletions,
        id,
        message: 'Ticket supprimé',
        description: title,
        send: () => write({ type: 'delete-ticket', id }),
      }),
    [write],
  );

  return useMemo(
    () => ({ create, update, move, complete, remove }),
    [create, update, move, complete, remove],
  );
}
