import { describe, expect, it } from 'vitest';
import { daysUntil, formatDate, formatDay, formatNumericDate, toDay, toLocalDate } from '../days';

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

describe('formatNumericDate', () => {
  it('should write the day first and keep the zeros, given a day', () => {
    expect(formatNumericDate('2027-03-01')).toBe('01/03/2027');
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
