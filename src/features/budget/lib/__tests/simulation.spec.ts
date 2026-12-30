import { describe, expect, it } from 'vitest';
import type { BudgetItem, Quote } from '@/lib/api/types';
import {
  chooseQuote,
  describeComparison,
  describeKeptBudget,
  describeRemaining,
  NO_CHANGE,
  simulateBudget,
} from '../simulation';

const PERRIN: Quote = {
  id: 'perrin',
  vendorName: 'Maison Perrin',
  fixedPriceInCents: 50_000,
  pricePerPersonInCents: 8_500,
};
const HALLES: Quote = {
  id: 'halles',
  vendorName: 'Les Halles',
  fixedPriceInCents: 0,
  pricePerPersonInCents: 12_000,
};
const CATERER: BudgetItem = {
  id: 'caterer',
  name: 'Traiteur',
  estimateInCents: 1_500_000,
  quotes: [HALLES, PERRIN],
  selectedQuoteId: 'halles',
};
const DJ: BudgetItem = {
  id: 'dj',
  name: 'DJ',
  estimateInCents: 80_000,
  quotes: [],
  selectedQuoteId: null,
};
const BUDGET = { items: [CATERER, DJ], people: 10 };
const choosePerrin = chooseQuote(NO_CHANGE, { itemId: 'caterer', quoteId: 'perrin' });
const withPlainSpaces = (text: string) => text.replace(/\s/g, ' ');

describe('simulateBudget', () => {
  it('should start from the current budget, given no change', () => {
    expect(simulateBudget(BUDGET, NO_CHANGE)).toEqual({
      items: BUDGET.items.map((item) => ({
        item,
        forecastInCents: expect.any(Number),
        differenceInCents: 0,
      })),
      people: 10,
      totalInCents: 200_000,
      differenceInCents: 0,
      missingCount: 0,
      changedChoices: [],
      keptTotalInCents: 200_000,
    });
  });

  it('should compare every item and the total, given another quote and more people', () => {
    const simulated = simulateBudget(BUDGET, { ...choosePerrin, people: 80 });

    expect(simulated).toMatchObject({
      items: [
        {
          item: { selectedQuoteId: 'perrin' },
          forecastInCents: 730_000,
          differenceInCents: 610_000,
        },
        { item: DJ, forecastInCents: 80_000, differenceInCents: 0 },
      ],
      people: 80,
      totalInCents: 810_000,
      differenceInCents: 610_000,
    });
  });

  it('should keep the quotes but not the number of people, given both changed', () => {
    const simulated = simulateBudget(BUDGET, { ...choosePerrin, people: 80 });

    expect(simulated).toMatchObject({
      changedChoices: [{ itemId: 'caterer', quoteId: 'perrin' }],
      keptTotalInCents: 215_000,
    });
  });

  it('should count the whole amount as a difference, given an item without one before', () => {
    const items = [{ ...CATERER, estimateInCents: null, selectedQuoteId: null }];

    const simulated = simulateBudget({ items, people: 10 }, choosePerrin);

    expect(simulated).toMatchObject({
      items: [{ forecastInCents: 135_000, differenceInCents: 135_000 }],
      differenceInCents: 135_000,
      missingCount: 0,
    });
  });

  it('should go back to the estimate, given no quote chosen', () => {
    const undecided = chooseQuote(NO_CHANGE, { itemId: 'caterer', quoteId: null });

    expect(simulateBudget(BUDGET, undecided).totalInCents).toBe(1_580_000);
  });

  it.each([
    [
      'the current choice picked again',
      chooseQuote(choosePerrin, { itemId: 'caterer', quoteId: 'halles' }),
    ],
    ['a quote deleted meanwhile', chooseQuote(NO_CHANGE, { itemId: 'caterer', quoteId: 'gone' })],
    ['an item deleted meanwhile', chooseQuote(NO_CHANGE, { itemId: 'gone', quoteId: 'perrin' })],
  ])('should change nothing, given %s', (_, simulation) => {
    expect(simulateBudget(BUDGET, simulation)).toMatchObject({
      totalInCents: 200_000,
      changedChoices: [],
    });
  });
});

describe('describeComparison', () => {
  it.each([
    ['more', 610_000, '6 100 € de plus que votre budget actuel'],
    ['less', -15_050, '150,50 € de moins que votre budget actuel'],
    ['the same', 0, 'Comme votre budget actuel'],
  ])('should compare with the current budget, given %s', (_, difference, text) => {
    expect(withPlainSpaces(describeComparison(difference))).toBe(text);
  });
});

describe('describeRemaining', () => {
  it.each([
    ['money left', 2_190_000, '21 900 € sous votre maximum'],
    ['too much', -50_000, '500 € au-dessus de votre maximum'],
    ['nothing left', 0, 'Pile votre maximum'],
  ])('should compare with the maximum, given %s', (_, remaining, text) => {
    expect(withPlainSpaces(describeRemaining(remaining))).toBe(text);
  });
});

describe('describeKeptBudget', () => {
  it.each([
    ['nothing changed', NO_CHANGE, 'Choisissez un autre devis ou changez le nombre de personnes.'],
    [
      'only the number of people',
      { ...NO_CHANGE, people: 80 },
      'Le nombre de personnes ne s’enregistre pas : le budget suit votre liste d’invités.',
    ],
    ['only a quote', choosePerrin, 'Votre budget passera à 2 150 €.'],
    [
      'both',
      { ...choosePerrin, people: 80 },
      'Votre budget passera à 2 150 € : il compte les 10 personnes de votre liste, pas les 80 de l’essai.',
    ],
  ])('should tell what will be saved, given %s', (_, simulation, text) => {
    const simulated = simulateBudget(BUDGET, simulation);

    expect(withPlainSpaces(describeKeptBudget(simulated, BUDGET.people))).toBe(text);
  });
});
