import type { Board, Ticket } from '@/lib/api/types';
import { ticketsOf } from './board-operations';
import { columnHeadingId, ticketButtonId } from './columns';

/** Keeps keyboard users where they were: on the next ticket, or else on the column heading. */
export function focusAfterDeletion(board: Board, { id, status, position }: Ticket): void {
  const others = ticketsOf(board, status).filter((ticket) => ticket.id !== id);
  const next = others[position] ?? others.at(-1);
  const target = next ? ticketButtonId(next.id) : columnHeadingId(status);
  // After the menu or the dialog has given the focus back to an element that is now gone.
  setTimeout(() => document.getElementById(target)?.focus(), 50);
}
