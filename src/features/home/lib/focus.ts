import type { Ticket } from '@/lib/api/types';

export const WEEK_HEADING_ID = 'week-heading';
export const weekTicketId = (id: string) => `week-ticket-${id}`;

export function focusNextWeekTicket(tickets: Ticket[], id: string): void {
  const index = tickets.findIndex((ticket) => ticket.id === id);
  const next = tickets[index + 1] ?? tickets[index - 1];
  const target = next ? weekTicketId(next.id) : WEEK_HEADING_ID;
  setTimeout(() => document.getElementById(target)?.focus(), 50);
}
