import type { TicketStatus } from '@/lib/api/types';

export const COLUMN_LABELS: Record<TicketStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Réalisé',
};

export const columnHeadingId = (status: TicketStatus) => `column-${status}`;
export const ticketButtonId = (id: string) => `ticket-${id}`;
