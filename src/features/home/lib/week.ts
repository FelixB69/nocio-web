import type { Board, Ticket } from '@/lib/api/types';
import { daysUntil } from '@/lib/days';

const DAYS_AHEAD = 7;

type DatedTicket = Ticket & { readonly dueDate: string };

const isDated = (ticket: Ticket): ticket is DatedTicket => ticket.dueDate !== null;

export function ticketsOfTheWeek(board: Board, today: string): DatedTicket[] {
  return board.columns
    .filter(({ status }) => status !== 'DONE')
    .flatMap(({ tickets }) => tickets)
    .filter(isDated)
    .filter(({ dueDate }) => daysUntil(dueDate, today) <= DAYS_AHEAD)
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate));
}

export const hasDueDates = (board: Board): boolean =>
  board.columns.some(({ tickets }) => tickets.some(isDated));
