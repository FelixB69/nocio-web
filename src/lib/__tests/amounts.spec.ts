import { describe, expect, it } from 'vitest';
import { formatAmount, formatDifference, parseAmount, toAmountInput } from '../amounts';

const withPlainSpaces = (text: string) => text.replace(/\s/g, ' ');

describe('formatAmount', () => {
  it.each([
    [0, '0 €'],
    [8_550, '85,50 €'],
    [1_845_000, '18 450 €'],
    [-120_000, '-1 200 €'],
  ])('should read as euros, given %i cents', (cents, text) => {
    expect(withPlainSpaces(formatAmount(cents))).toBe(text);
  });
});

describe('formatDifference', () => {
  it.each([
    [610_000, '+6 100 €'],
    [-15_050, '-150,50 €'],
  ])('should show the sign, given %i cents', (cents, text) => {
    expect(withPlainSpaces(formatDifference(cents))).toBe(text);
  });
});

describe('parseAmount', () => {
  it.each([
    ['1500', 150_000],
    ['1 500', 150_000],
    ['1\u202f500 €', 150_000],
    ['85,5', 8_550],
    ['85.50', 8_550],
    ['0,29', 29],
    [' 0 ', 0],
  ])('should give the cents, given "%s"', (raw, cents) => {
    expect(parseAmount(raw)).toBe(cents);
  });

  it.each(['', '€', 'mille', '-5', '1.500', '85,505', '1,500,00', '1e3'])(
    'should give nothing, given "%s"',
    (raw) => {
      expect(parseAmount(raw)).toBeNull();
    },
  );
});

describe('toAmountInput', () => {
  it.each([
    [null, ''],
    [0, '0'],
    [150_000, '1500'],
    [8_550, '85,50'],
    [8_505, '85,05'],
  ])('should give a text that reads back the same, given %s', (cents, text) => {
    expect(toAmountInput(cents)).toBe(text);
    expect(parseAmount(text)).toBe(cents);
  });
});
