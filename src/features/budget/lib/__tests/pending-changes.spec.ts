import { describe, expect, it } from 'vitest';
import type { BudgetItem } from '@/lib/api/types';
import { applySelection, hideDeletedQuotes, quoteDeletionKey } from '../pending-changes';

const quote = (id: string) => ({
  id,
  vendorName: id,
  fixedPriceInCents: 100,
  pricePerPersonInCents: 0,
});
const CATERER: BudgetItem = {
  id: 'caterer',
  name: 'Traiteur',
  estimateInCents: null,
  quotes: [quote('perrin'), quote('halles')],
  selectedQuoteId: 'perrin',
};
const PHOTO: BudgetItem = { ...CATERER, id: 'photo', quotes: [], selectedQuoteId: null };

describe('applySelection', () => {
  it('should select the quote in its item only, given two items', () => {
    const items = applySelection([CATERER, PHOTO], { itemId: 'caterer', quoteId: 'halles' });

    expect(items).toEqual([{ ...CATERER, selectedQuoteId: 'halles' }, PHOTO]);
  });
});

describe('hideDeletedQuotes', () => {
  it('should go back to the estimate, given the selected quote', () => {
    const deleted = new Set([quoteDeletionKey({ itemId: 'caterer', quoteId: 'perrin' })]);

    expect(hideDeletedQuotes(CATERER, deleted)).toEqual({
      ...CATERER,
      quotes: [quote('halles')],
      selectedQuoteId: null,
    });
  });

  it('should keep the selected quote, given another one', () => {
    const deleted = new Set([quoteDeletionKey({ itemId: 'caterer', quoteId: 'halles' })]);

    expect(hideDeletedQuotes(CATERER, deleted)).toEqual({
      ...CATERER,
      quotes: [quote('perrin')],
    });
  });

  it('should keep the item as it is, given a quote deleted elsewhere', () => {
    const deleted = new Set([quoteDeletionKey({ itemId: 'photo', quoteId: 'perrin' })]);

    expect(hideDeletedQuotes(CATERER, deleted)).toBe(CATERER);
  });
});
