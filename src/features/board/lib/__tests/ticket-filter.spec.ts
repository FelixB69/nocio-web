import { describe, expect, it } from 'vitest';
import { matchesFilter } from '../ticket-filter';
import { music, venue } from './fixtures';

const TODAY = '2026-12-29';
const lateVenue = { category: venue, dueDate: '2026-12-28', status: 'TODO' } as const;

describe('matchesFilter', () => {
  it.each([
    ['no filter', { categoryId: null, lateOnly: false }, true],
    ['its category', { categoryId: venue.id, lateOnly: false }, true],
    ['another category', { categoryId: music.id, lateOnly: false }, false],
    ['the late tickets', { categoryId: null, lateOnly: true }, true],
    ['the late tickets of its category', { categoryId: venue.id, lateOnly: true }, true],
    ['the late tickets of another category', { categoryId: music.id, lateOnly: true }, false],
  ])('should tell whether a late ticket is shown, given %s', (_, filter, shown) => {
    expect(matchesFilter(lateVenue, filter, TODAY)).toBe(shown);
  });

  it.each([
    ['done', { ...lateVenue, status: 'DONE' } as const],
    ['due today', { ...lateVenue, dueDate: TODAY }],
    ['without a due date', { ...lateVenue, dueDate: null }],
  ])('should hide the ticket from the late ones, given a ticket %s', (_, ticket) => {
    expect(matchesFilter(ticket, { categoryId: null, lateOnly: true }, TODAY)).toBe(false);
  });
});
