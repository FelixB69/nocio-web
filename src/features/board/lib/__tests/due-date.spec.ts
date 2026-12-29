import { describe, expect, it } from 'vitest';
import { describeDueDate, isLate } from '../due-date';

const TODAY = '2026-12-29';

describe('isLate', () => {
  it.each([
    ['the day before', '2026-12-28', 'TODO', true],
    ['the day before, already started', '2026-12-28', 'IN_PROGRESS', true],
    ['the day before, but done', '2026-12-28', 'DONE', false],
    ['today', TODAY, 'TODO', false],
    ['tomorrow', '2026-12-30', 'TODO', false],
  ] as const)('should tell whether the ticket is late, given %s', (_, dueDate, status, late) => {
    expect(isLate({ dueDate, status }, TODAY)).toBe(late);
  });

  it('should not be late, given no due date', () => {
    expect(isLate({ dueDate: null, status: 'TODO' }, TODAY)).toBe(false);
  });
});

describe('describeDueDate', () => {
  it.each([
    [TODAY, "Aujourd'hui"],
    ['2026-12-30', 'Demain'],
    ['2027-01-14', '14/01/2027'],
    ['2026-12-28', "28/12/2026, en retard d'un jour"],
    ['2026-12-26', '26/12/2026, en retard de 3 jours'],
  ])('should put the due date into words, given %s', (dueDate, text) => {
    expect(describeDueDate(dueDate, 'TODO', TODAY)).toBe(text);
  });

  it.each([
    ['2026-12-26', '26/12/2026'],
    [TODAY, '29/12/2026'],
  ])('should give the plain date, given a ticket done and due on %s', (dueDate, text) => {
    expect(describeDueDate(dueDate, 'DONE', TODAY)).toBe(text);
  });
});
