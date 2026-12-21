import { describe, expect, it } from 'vitest';
import { aBoard, idsOf, music, venue } from '@/features/board/lib/__tests/fixtures';
import { applyOperation, type BoardOperation } from '@/features/board/lib/pending-operations';
import { applyToCategories, filterByCategory, firstUnusedColor, sameName } from '../categories';

const board = aBoard({ TODO: ['a', 'b'], DONE: ['c'] }, { a: venue, b: music, c: venue });
const categoriesOf = (operation: BoardOperation) =>
  applyOperation(board, operation)
    .columns.flatMap(({ tickets }) => tickets)
    .map(({ category }) => category && `${category.name} ${category.color}`);

describe('A category operation on the board', () => {
  it('should rename the category on its tickets only, given an update', () => {
    const operation = { type: 'update-category', id: 'venue', input: { name: 'Domaine' } } as const;

    expect(categoriesOf(operation)).toEqual(['Domaine GREEN', 'Musique TEAL', 'Domaine GREEN']);
  });

  it('should keep the tickets without a category, given a deletion', () => {
    expect(categoriesOf({ type: 'delete-category', id: 'venue' })).toEqual([
      null,
      'Musique TEAL',
      null,
    ]);
  });
});

describe('applyToCategories', () => {
  it('should sort by name again, given a rename', () => {
    const categories = applyToCategories([venue, music], {
      type: 'update-category',
      id: 'venue',
      input: { name: 'Zone' },
    });

    expect(categories.map(({ name }) => name)).toEqual(['Musique', 'Zone']);
  });

  it('should remove the category, given a deletion', () => {
    const categories = applyToCategories([venue, music], { type: 'delete-category', id: 'venue' });

    expect(categories).toEqual([music]);
  });

  it('should change nothing, given a ticket operation', () => {
    const categories = [venue, music];

    expect(applyToCategories(categories, { type: 'delete-ticket', id: 'a' })).toBe(categories);
  });
});

describe('filterByCategory', () => {
  it('should keep the tickets of the category in the three columns, given a filter', () => {
    const filtered = filterByCategory(board, 'venue');

    expect(filtered.columns.map(({ tickets }) => tickets.map(({ id }) => id))).toEqual([
      ['a'],
      [],
      ['c'],
    ]);
  });

  it('should return the board as is, given no filter', () => {
    expect(filterByCategory(board, null)).toBe(board);
    expect(idsOf(board).TODO).toEqual(['a', 'b']);
  });
});

describe('sameName', () => {
  it.each([
    ['décoration', 'DÉCORATION', true],
    [' Lieu ', 'lieu', true],
    ['Lieu', 'Lieux', false],
  ])('should compare %s and %s whatever the case, given two names', (left, right, expected) => {
    expect(sameName(left, right)).toBe(expected);
  });
});

describe('firstUnusedColor', () => {
  it('should skip the colors already taken, given some categories', () => {
    expect(firstUnusedColor([{ ...venue, color: 'RED' }])).toBe('ORANGE');
    expect(firstUnusedColor([])).toBe('RED');
  });
});
