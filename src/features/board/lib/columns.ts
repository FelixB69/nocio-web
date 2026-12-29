import type { TicketStatus } from '@/lib/api/types';

export const COLUMN_LABELS: Record<TicketStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Réalisé',
};

export const COLUMN_TILES: Record<TicketStatus, string> = {
  TODO: 'bg-neutral',
  IN_PROGRESS: 'bg-accent',
  DONE: 'bg-success',
};

export const COLUMN_TICKET_HOVERS: Record<TicketStatus, string> = {
  TODO: 'hover:bg-neutral',
  IN_PROGRESS: 'hover:bg-accent/50',
  DONE: 'hover:bg-success/50',
};

export const COLUMN_DROP_TARGETS: Record<TicketStatus, string> = {
  TODO: 'bg-neutral',
  IN_PROGRESS: 'bg-accent/50',
  DONE: 'bg-success/50',
};

export const columnHeadingId = (status: TicketStatus) => `column-${status}`;
export const ticketButtonId = (id: string) => `ticket-${id}`;
