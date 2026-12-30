import { describe, expect, it } from 'vitest';
import type { BudgetItem, GuestGroup, GuestStatus, Quote } from '@/lib/api/types';
import {
  countExpectedPeople,
  describeExpectedPeople,
  describeForecastSource,
  describeQuotePrice,
  itemForecast,
  quoteTotal,
  totalForecast,
} from '../forecast';

const PERRIN: Quote = {
  id: 'perrin',
  vendorName: 'Maison Perrin',
  fixedPriceInCents: 50_000,
  pricePerPersonInCents: 8_500,
};
const HALLES: Quote = {
  id: 'halles',
  vendorName: 'Les Halles',
  fixedPriceInCents: 790_000,
  pricePerPersonInCents: 0,
};
const anItem = (item: Partial<BudgetItem> = {}): BudgetItem => ({
  id: 'caterer',
  name: 'Traiteur',
  estimateInCents: 800_000,
  quotes: [PERRIN, HALLES],
  selectedQuoteId: null,
  ...item,
});
const withPlainSpaces = (text: string) => text.replace(/\s/g, ' ');

const aGroup = (...statuses: GuestStatus[]): GuestGroup => ({
  id: 'cousins',
  name: 'Cousins',
  guests: statuses.map((status, index) => ({ id: `${index}`, name: 'Inès', status })),
});

describe('countExpectedPeople', () => {
  it('should count the couple and leave out the absent, given every answer', () => {
    const groups = [aGroup('ATTENDING', 'DECLINED'), aGroup('PENDING')];

    expect(countExpectedPeople(groups)).toBe(4);
  });

  it('should count the couple, given no guest yet', () => {
    expect(countExpectedPeople([])).toBe(2);
  });
});

describe('describeExpectedPeople', () => {
  it.each([
    [
      'every answer',
      [aGroup('ATTENDING', 'ATTENDING', 'PENDING', 'DECLINED')],
      '2 invités qui viennent, 1 sans réponse et vous deux',
    ],
    ['a single guest who comes', [aGroup('ATTENDING')], '1 invité qui vient et vous deux'],
    ['no answer yet', [aGroup('PENDING', 'PENDING')], '2 invités sans réponse et vous deux'],
    ['no guest yet', [], 'vous deux, sans invité pour l’instant'],
  ])('should say who is counted, given %s', (_, groups, text) => {
    expect(describeExpectedPeople(groups)).toBe(text);
  });
});

describe('quoteTotal', () => {
  it('should add the price of each person to the fixed price, given both', () => {
    expect(quoteTotal(PERRIN, 10)).toBe(135_000);
  });
});

describe('itemForecast', () => {
  it.each([
    ['the selected quote', anItem({ selectedQuoteId: 'perrin' }), 135_000],
    ['an estimate and no selected quote', anItem(), 800_000],
    ['a free item', anItem({ estimateInCents: 0 }), 0],
    ['neither an estimate nor a selected quote', anItem({ estimateInCents: null }), null],
  ])('should give what is expected to be paid, given %s', (_, item, forecast) => {
    expect(itemForecast(item, 10)).toBe(forecast);
  });
});

describe('totalForecast', () => {
  it('should add what is known and count the rest, given an item without an amount', () => {
    const items = [
      anItem({ selectedQuoteId: 'perrin' }),
      anItem({ estimateInCents: 180_000 }),
      anItem({ estimateInCents: null }),
    ];

    expect(totalForecast(items, 10)).toEqual({ totalInCents: 315_000, missingCount: 1 });
  });
});

describe('describeQuotePrice', () => {
  it.each([
    ['both prices', PERRIN, '500 € + 85 € × 10 personnes'],
    ['a price per person', { ...PERRIN, fixedPriceInCents: 0 }, '85 € × 10 personnes'],
    ['a fixed price', HALLES, 'Prix fixe'],
  ])('should show the calculation, given %s', (_, quote, text) => {
    expect(withPlainSpaces(describeQuotePrice(quote, 10))).toBe(text);
  });
});

describe('describeForecastSource', () => {
  it.each([
    ['a selected quote', anItem({ selectedQuoteId: 'halles' }), 'Les Halles'],
    [
      'a selected quote with a price per person',
      anItem({ selectedQuoteId: 'perrin' }),
      'Maison Perrin, 500 € + 85 € × 10 personnes',
    ],
    ['an estimate', anItem({ quotes: [] }), 'Estimation'],
    ['an estimate and a quote', anItem({ quotes: [PERRIN] }), 'Estimation, 1 devis à étudier'],
    ['an estimate and quotes', anItem(), 'Estimation, 2 devis à comparer'],
    ['quotes only', anItem({ estimateInCents: null }), '2 devis à comparer'],
    ['nothing', anItem({ estimateInCents: null, quotes: [] }), 'Ni estimation ni devis'],
  ])('should say where the amount comes from, given %s', (_, item, text) => {
    expect(withPlainSpaces(describeForecastSource(item, 10))).toBe(text);
  });
});
