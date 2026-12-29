import { describe, expect, it } from 'vitest';
import { describeCloseDay, elapsedMonths } from '../countdown';

describe('elapsedMonths', () => {
  it.each([
    ['more than a year ahead', '2028-06-19', '2026-12-29', 0],
    ['exactly a year ahead', '2027-12-29', '2026-12-29', 0],
    ['a year ahead minus a day', '2027-12-28', '2026-12-29', 0],
    ['eleven months ahead', '2027-11-29', '2026-12-29', 1],
    ['less than six months ahead', '2027-06-19', '2026-12-29', 6],
    ['the day before', '2027-06-19', '2027-06-18', 11],
    ['the wedding day', '2027-06-19', '2027-06-19', 12],
    ['a wedding already over', '2027-06-19', '2028-01-01', 12],
  ])('should fill the months gone out of twelve, given %s', (_, date, today, months) => {
    expect(elapsedMonths(date, today)).toBe(months);
  });
});

describe('describeCloseDay', () => {
  it.each([
    [1, 'C’est demain'],
    [0, 'C’est aujourd’hui'],
    [-1, 'C’était hier'],
    [-12, 'Il y a 12 jours'],
  ])('should use words, given %i days to go', (days, text) => {
    expect(describeCloseDay(days)).toBe(text);
  });

  it('should leave the number to the symbol, given several days to go', () => {
    expect(describeCloseDay(2)).toBeNull();
  });
});
