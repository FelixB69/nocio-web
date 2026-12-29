import { describe, expect, it } from 'vitest';
import type { Board, Ticket, TicketStatus } from '@/lib/api/types';
import { hasDueDates, ticketsOfTheWeek } from '../week';

const TODAY = '2026-12-29';

function aTicket(id: string, dueDate: string | null, status: TicketStatus = 'TODO'): Ticket {
  return {
    id,
    title: id,
    description: null,
    dueDate,
    status,
    position: 0,
    category: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  };
}

function aBoardOf(...tickets: Ticket[]): Board {
  const statuses: TicketStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
  return {
    columns: statuses.map((status) => ({
      status,
      tickets: tickets.filter((ticket) => ticket.status === status),
    })),
  };
}

describe('ticketsOfTheWeek', () => {
  it.each([
    ['late', '2026-12-01', true],
    ['due today', TODAY, true],
    ['due in seven days', '2027-01-05', true],
    ['due in eight days', '2027-01-06', false],
    ['without a due date', null, false],
  ])('should tell what to do this week, given a ticket %s', (_, dueDate, isShown) => {
    const tickets = ticketsOfTheWeek(aBoardOf(aTicket('menu', dueDate)), TODAY);

    expect(tickets.map(({ id }) => id)).toEqual(isShown ? ['menu'] : []);
  });

  it('should leave out what is done, given a due date this week', () => {
    const board = aBoardOf(aTicket('menu', TODAY, 'DONE'));

    expect(ticketsOfTheWeek(board, TODAY)).toEqual([]);
  });

  it('should put the most urgent first, given tickets of several columns', () => {
    const board = aBoardOf(
      aTicket('menu', '2026-12-31'),
      aTicket('band', TODAY),
      aTicket('flowers', '2026-12-31'),
      aTicket('venue', '2026-12-20', 'IN_PROGRESS'),
    );

    const tickets = ticketsOfTheWeek(board, TODAY);

    expect(tickets.map(({ id }) => id)).toEqual(['venue', 'band', 'menu', 'flowers']);
  });
});

describe('hasDueDates', () => {
  it.each([
    ['a ticket with a due date', aBoardOf(aTicket('menu', '2027-05-01')), true],
    ['tickets without one', aBoardOf(aTicket('menu', null)), false],
    ['no ticket', aBoardOf(), false],
  ])('should tell whether due dates are in use, given %s', (_, board, expected) => {
    expect(hasDueDates(board)).toBe(expected);
  });
});
