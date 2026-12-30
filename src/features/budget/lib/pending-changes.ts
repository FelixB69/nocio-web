import type { BudgetItem } from '@/lib/api/types';

export interface QuoteSelection {
  readonly itemId: string;
  readonly quoteId: string | null;
}

export interface QuoteInItem {
  readonly itemId: string;
  readonly quoteId: string;
}

export const quoteDeletionKey = ({ itemId, quoteId }: QuoteInItem): string =>
  `${itemId}/${quoteId}`;

export function parseQuoteDeletionKey(key: string): QuoteInItem {
  const [itemId, quoteId] = key.split('/') as [string, string];
  return { itemId, quoteId };
}

export const applySelection = (
  items: BudgetItem[],
  { itemId, quoteId }: QuoteSelection,
): BudgetItem[] =>
  items.map((item) => (item.id === itemId ? { ...item, selectedQuoteId: quoteId } : item));

export function hideDeletedQuotes(item: BudgetItem, deletedKeys: ReadonlySet<string>): BudgetItem {
  const isDeleted = (quoteId: string) =>
    deletedKeys.has(quoteDeletionKey({ itemId: item.id, quoteId }));
  const quotes = item.quotes.filter(({ id }) => !isDeleted(id));
  if (quotes.length === item.quotes.length) return item;

  const isSelectionKept = quotes.some(({ id }) => id === item.selectedQuoteId);
  return { ...item, quotes, selectedQuoteId: isSelectionKept ? item.selectedQuoteId : null };
}
