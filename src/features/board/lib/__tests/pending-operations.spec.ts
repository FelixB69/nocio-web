import { describe, expect, it } from 'vitest';
import type { Board } from '@/lib/api/types';
import { findTicket, updateTicket } from '../board-operations';
import { applyOperation } from '../pending-operations';
import { aBoard } from './fixtures';

const dueDateOf = (board: Board) => findTicket(board, 'a')?.dueDate;

describe('applyOperation', () => {
  const board = updateTicket(aBoard({ TODO: ['a'] }), 'a', { dueDate: '2027-01-14' });

  it.each([
    ['another due date', { dueDate: '2027-02-01' }, '2027-02-01'],
    ['no due date any more', { dueDate: null }, null],
    ['only a title', { title: 'B' }, '2027-01-14'],
  ])('should show the due date at once, given %s', (_, input, expected) => {
    expect(dueDateOf(applyOperation(board, { type: 'update-ticket', id: 'a', input }))).toBe(
      expected,
    );
  });

  it('should show the due date of a new ticket, given a creation still being sent', () => {
    const created = applyOperation(aBoard({}), {
      type: 'create-ticket',
      temporaryId: 'a',
      input: { title: 'A', dueDate: '2027-01-14' },
      category: null,
    });

    expect(dueDateOf(created)).toBe('2027-01-14');
  });
});
