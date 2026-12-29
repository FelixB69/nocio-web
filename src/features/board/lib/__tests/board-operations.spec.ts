import { describe, expect, it } from 'vitest';
import {
  addTicket,
  filterTickets,
  moveTicket,
  removeTickets,
  toServerPosition,
  updateTicket,
} from '../board-operations';
import { aBoard, idsOf, music, venue } from './fixtures';

describe('moveTicket', () => {
  it.each([
    ['up', 'c', 0, ['c', 'a', 'b']],
    ['down', 'a', 1, ['b', 'a', 'c']],
    ['beyond the end', 'a', 99, ['b', 'c', 'a']],
  ])('should reorder the column, given a move %s', (_, id, position, expected) => {
    const board = moveTicket(aBoard({ TODO: ['a', 'b', 'c'] }), id, { status: 'TODO', position });

    expect(idsOf(board).TODO).toEqual(expected);
  });

  it('should renumber both columns, given another column', () => {
    const before = aBoard({ TODO: ['a', 'b'], DONE: ['x', 'y'] });

    const board = moveTicket(before, 'a', { status: 'DONE', position: 1 });

    expect(idsOf(board)).toEqual({ TODO: ['b'], IN_PROGRESS: [], DONE: ['x', 'a', 'y'] });
    expect(idsOf(before).TODO).toEqual(['a', 'b']);
  });

  it('should give the same board, given the same move applied twice', () => {
    const move = { status: 'DONE', position: 1 } as const;
    const once = moveTicket(aBoard({ TODO: ['a', 'b'], DONE: ['x', 'y'] }), 'a', move);

    expect(moveTicket(once, 'a', move)).toEqual(once);
  });

  it('should leave the board as is, given an unknown ticket', () => {
    const board = aBoard({ TODO: ['a'] });

    expect(moveTicket(board, 'z', { status: 'DONE', position: 0 })).toEqual(board);
  });
});

describe('addTicket', () => {
  const ticket = {
    id: 'new',
    title: 'New',
    description: null,
    dueDate: '2027-01-14',
    category: venue,
  };

  it('should add the ticket at the bottom of TODO, given a new one', () => {
    const board = addTicket(aBoard({ TODO: ['a'] }), ticket);

    expect(idsOf(board).TODO).toEqual(['a', 'new']);
    expect(board.columns[0]!.tickets[1]).toMatchObject({
      title: 'New',
      dueDate: '2027-01-14',
      category: venue,
    });
  });

  it('should not add it twice, given a ticket the server already returned', () => {
    const board = aBoard({ DONE: ['new'] });

    expect(addTicket(board, ticket)).toEqual(board);
  });
});

describe('updateTicket', () => {
  it('should change the given fields only, given a category', () => {
    const board = updateTicket(aBoard({ TODO: ['a', 'b'] }), 'b', { category: music });

    expect(board.columns[0]!.tickets.map(({ title, category }) => [title, category])).toEqual([
      ['a', null],
      ['b', music],
    ]);
  });
});

describe('filterTickets', () => {
  it('should keep the positions of the whole column, given a hidden ticket in between', () => {
    const board = filterTickets(aBoard({ TODO: ['a', 'b', 'c'] }), ({ id }) => id !== 'b');

    expect(board.columns[0]!.tickets.map(({ id, position }) => [id, position])).toEqual([
      ['a', 0],
      ['c', 2],
    ]);
  });
});

describe('removeTickets', () => {
  it('should close the gaps, given several tickets', () => {
    const board = removeTickets(
      aBoard({ TODO: ['a', 'b', 'c'], DONE: ['x'] }),
      new Set(['a', 'x']),
    );

    expect(idsOf(board)).toEqual({ TODO: ['b', 'c'], IN_PROGRESS: [], DONE: [] });
  });
});

describe('toServerPosition', () => {
  const server = aBoard({ TODO: ['a', 'b', 'c', 'd'], DONE: ['x'] });
  const visible = removeTickets(server, new Set(['b']));

  it.each([
    ['the top', 'd', 0, ['d', 'a', 'b', 'c']],
    ['after the hidden ticket', 'd', 1, ['a', 'b', 'd', 'c']],
    ['the bottom', 'a', 2, ['b', 'c', 'd', 'a']],
  ])('should land where the user dropped it, given %s', (_, id, position, expected) => {
    const move = { status: 'TODO', position } as const;

    const serverMove = { ...move, position: toServerPosition(server, visible, id, move) };

    const after = moveTicket(server, id, serverMove);
    expect(idsOf(after).TODO).toEqual(expected);
    expect(idsOf(removeTickets(after, new Set(['b']))).TODO).toEqual(
      idsOf(moveTicket(visible, id, move)).TODO,
    );
  });

  it('should go to the bottom, given a column whose only ticket is hidden', () => {
    const hidden = removeTickets(server, new Set(['x']));

    expect(toServerPosition(server, hidden, 'a', { status: 'DONE', position: 0 })).toBe(1);
  });
});
