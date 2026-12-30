import { describe, expect, it } from 'vitest';
import { budgetItemFormSchema, maxBudgetFormSchema, quoteFormSchema } from '../budget-forms.schema';

const messages = (result: { error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  result.error?.issues.map(({ path, message }) => [path.join('.'), message]);

describe('budgetItemFormSchema', () => {
  it('should give cents, given an amount in euros', () => {
    expect(budgetItemFormSchema.parse({ name: ' Photo ', estimateInCents: '1 800' })).toEqual({
      name: 'Photo',
      estimateInCents: 180_000,
    });
  });

  it('should have no estimate, given an empty field', () => {
    expect(budgetItemFormSchema.parse({ name: 'Photo', estimateInCents: ' ' })).toEqual({
      name: 'Photo',
      estimateInCents: null,
    });
  });

  it.each([
    ['letters', 'mille', 'Écrivez un montant comme 1500 ou 85,50.'],
    ['more than a million', '1000001', 'Un million d’euros maximum.'],
  ])('should explain the refusal, given %s', (_, estimateInCents, message) => {
    const result = budgetItemFormSchema.safeParse({ name: 'Photo', estimateInCents });

    expect(messages(result)).toEqual([['estimateInCents', message]]);
  });
});

describe('quoteFormSchema', () => {
  it('should count an empty price as zero, given the other one', () => {
    const quote = { vendorName: 'Perrin', fixedPriceInCents: '', pricePerPersonInCents: '85' };

    expect(quoteFormSchema.parse(quote)).toEqual({
      vendorName: 'Perrin',
      fixedPriceInCents: 0,
      pricePerPersonInCents: 8_500,
    });
  });

  it('should ask for a price, given none', () => {
    const quote = { vendorName: 'Perrin', fixedPriceInCents: '', pricePerPersonInCents: '0' };

    expect(messages(quoteFormSchema.safeParse(quote))).toEqual([
      ['fixedPriceInCents', 'Indiquez au moins un des deux prix.'],
    ]);
  });
});

describe('maxBudgetFormSchema', () => {
  it.each(['', '0'])('should ask for an amount, given "%s"', (maxBudgetInCents) => {
    expect(messages(maxBudgetFormSchema.safeParse({ maxBudgetInCents }))).toEqual([
      ['maxBudgetInCents', 'Indiquez un montant.'],
    ]);
  });
});
