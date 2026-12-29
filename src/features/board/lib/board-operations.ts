import type { Board, Category, MoveTicketInput, Ticket, TicketStatus } from '@/lib/api/types';

export type NewTicket = Pick<Ticket, 'id' | 'title' | 'description' | 'dueDate' | 'category'>;
export type TicketChanges = Partial<Pick<Ticket, 'title' | 'description' | 'dueDate' | 'category'>>;

export function findTicket(board: Board, id: string): Ticket | undefined {
  return board.columns.flatMap(({ tickets }) => tickets).find((ticket) => ticket.id === id);
}

export function ticketsOf(board: Board, status: TicketStatus): Ticket[] {
  return board.columns.find((column) => column.status === status)?.tickets ?? [];
}

export function filterTickets(board: Board, keep: (ticket: Ticket) => boolean): Board {
  return {
    ...board,
    columns: board.columns.map((column) => ({ ...column, tickets: column.tickets.filter(keep) })),
  };
}

export function addTicket(board: Board, ticket: NewTicket): Board {
  if (findTicket(board, ticket.id)) return board;
  const now = new Date().toISOString();
  return mapColumns(board, (tickets, status) =>
    status === 'TODO'
      ? [
          ...tickets,
          { ...ticket, status, position: tickets.length, createdAt: now, updatedAt: now },
        ]
      : tickets,
  );
}

export function updateTicket(board: Board, id: string, changes: TicketChanges): Board {
  return mapTickets(board, (ticket) => (ticket.id === id ? { ...ticket, ...changes } : ticket));
}

export function moveTicket(board: Board, id: string, { status, position }: MoveTicketInput): Board {
  const moved = findTicket(board, id);
  if (!moved) return board;
  return mapColumns(board, (tickets, columnStatus) => {
    const others = tickets.filter((ticket) => ticket.id !== id);
    return columnStatus === status ? others.toSpliced(position, 0, moved) : others;
  });
}

export function removeTickets(board: Board, ids: ReadonlySet<string>): Board {
  if (ids.size === 0) return board;
  return mapColumns(board, (tickets) => tickets.filter((ticket) => !ids.has(ticket.id)));
}

export function updateCategory(board: Board, id: string, changes: Partial<Category>): Board {
  return mapTickets(board, (ticket) =>
    ticket.category?.id === id
      ? { ...ticket, category: { ...ticket.category, ...changes } }
      : ticket,
  );
}

export function removeCategories(board: Board, ids: ReadonlySet<string>): Board {
  if (ids.size === 0) return board;
  return mapTickets(board, (ticket) =>
    ticket.category && ids.has(ticket.category.id) ? { ...ticket, category: null } : ticket,
  );
}

export function toServerPosition(
  server: Board,
  visible: Board,
  id: string,
  { status, position }: MoveTicketInput,
): number {
  const without = (board: Board) => ticketsOf(board, status).filter((ticket) => ticket.id !== id);
  const serverColumn = without(server);
  const next = without(visible)[position];
  const index = next ? serverColumn.findIndex((ticket) => ticket.id === next.id) : -1;
  if (position === 0 && next) return 0;
  return index === -1 ? serverColumn.length : index;
}

function mapColumns(
  board: Board,
  change: (tickets: Ticket[], status: TicketStatus) => Ticket[],
): Board {
  return {
    ...board,
    columns: board.columns.map(({ status, tickets }) => ({
      status,
      tickets: change(tickets, status).map((ticket, position) =>
        ticket.position === position && ticket.status === status
          ? ticket
          : { ...ticket, status, position },
      ),
    })),
  };
}

function mapTickets(board: Board, change: (ticket: Ticket) => Ticket): Board {
  return mapColumns(board, (tickets) => tickets.map(change));
}
