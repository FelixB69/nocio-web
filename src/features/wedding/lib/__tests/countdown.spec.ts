import { describe, expect, it } from 'vitest';
import {
  daysUntil,
  describeDays,
  elapsedMonths,
  formatDate,
  formatDay,
  toDay,
  toLocalDate,
} from '../countdown';

describe('daysUntil', () => {
  it.each([
    ['several months ahead', '2027-06-19', '2026-12-29', 172],
    ['the day before', '2027-06-19', '2027-06-18', 1],
    ['the wedding day', '2027-06-19', '2027-06-19', 0],
    ['the day after', '2027-06-19', '2027-06-20', -1],
    ['a change to summer time in between', '2027-03-29', '2027-03-27', 2],
  ])('should count calendar days, given %s', (_, date, today, days) => {
    expect(daysUntil(date, today)).toBe(days);
  });
});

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

describe('describeDays', () => {
  it.each([
    [172, '172 jours'],
    [2, '2 jours'],
    [1, 'C’est demain'],
    [0, 'C’est aujourd’hui'],
    [-1, 'C’était hier'],
    [-12, 'Il y a 12 jours'],
  ])('should put the wait into words, given %i days', (days, text) => {
    expect(describeDays(days)).toBe(text);
  });
});

describe('formatDay', () => {
  it.each([
    ['2027-06-19', 'samedi 19 juin 2027'],
    ['2027-05-01', 'samedi 1er mai 2027'],
  ])('should write the day in French, given %s', (day, text) => {
    expect(formatDay(day)).toBe(text);
  });
});

describe('formatDate', () => {
  it('should leave the weekday out, given the first of a month', () => {
    expect(formatDate('2027-05-01')).toBe('1er mai 2027');
  });
});

describe('toLocalDate', () => {
  it.each(['2027-06-19', '2027-03-28', '2028-02-29'])(
    'should give back the same day, given %s',
    (day) => {
      expect(toDay(toLocalDate(day))).toBe(day);
    },
  );
});

describe('toDay', () => {
  it('should use the local calendar, given a time close to midnight', () => {
    expect(toDay(new Date(2027, 0, 5, 0, 1))).toBe('2027-01-05');
    expect(toDay(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
  });
});
