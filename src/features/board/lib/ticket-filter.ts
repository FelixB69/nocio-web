import type { Ticket } from '@/lib/api/types';
import { isLate } from './due-date';

export interface TicketFilter {
  readonly categoryId: string | null;
  readonly lateOnly: boolean;
}

export function matchesFilter(
  ticket: Pick<Ticket, 'category' | 'dueDate' | 'status'>,
  { categoryId, lateOnly }: TicketFilter,
  today: string,
): boolean {
  const inCategory = categoryId === null || ticket.category?.id === categoryId;
  return inCategory && (!lateOnly || isLate(ticket, today));
}
