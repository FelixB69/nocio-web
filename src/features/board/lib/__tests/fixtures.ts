import type { Board, Category, Ticket, TicketStatus } from '@/lib/api/types';

export const venue: Category = { id: 'venue', name: 'Lieu', color: 'GREEN' };
export const music: Category = { id: 'music', name: 'Musique', color: 'TEAL' };

/** `{ TODO: ['a', 'b'] }` gives a board whose ticket ids are "a" and "b". */
export function aBoard(
  ids: Partial<Record<TicketStatus, string[]>>,
  categories: Record<string, Category> = {},
): Board {
  const statuses: TicketStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
  return {
    columns: statuses.map((status) => ({
      status,
      tickets: (ids[status] ?? []).map((id, position): Ticket => ({
        id,
        title: id,
        description: null,
        status,
        position,
        category: categories[id] ?? null,
        createdAt: '2027-01-01T00:00:00.000Z',
        updatedAt: '2027-01-01T00:00:00.000Z',
      })),
    })),
  };
}

export function idsOf(board: Board): Record<TicketStatus, string[]> {
  return Object.fromEntries(
    board.columns.map(({ status, tickets }) => {
      if (tickets.some((ticket, index) => ticket.position !== index || ticket.status !== status)) {
        throw new Error(`Inconsistent column ${status}`);
      }
      return [status, tickets.map(({ id }) => id)];
    }),
  ) as Record<TicketStatus, string[]>;
}
