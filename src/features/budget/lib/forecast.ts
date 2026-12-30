import { countByStatus, guestsLabel } from '@/features/guests/lib/guests';
import { COUPLE_SEATS } from '@/features/tables/lib/seating-plan';
import type { BudgetItem, GuestGroup, Quote } from '@/lib/api/types';
import { formatAmount } from '@/lib/amounts';

const list = new Intl.ListFormat('fr');

export function countExpectedPeople(groups: GuestGroup[]): number {
  const { ATTENDING, PENDING } = countByStatus(groups);
  return ATTENDING + PENDING + COUPLE_SEATS;
}

export function describeExpectedPeople(groups: GuestGroup[]): string {
  const { ATTENDING, PENDING } = countByStatus(groups);
  if (ATTENDING + PENDING === 0) return 'vous deux, sans invité pour l’instant';

  const parts = ['vous deux'];
  if (PENDING > 0) {
    parts.unshift(`${PENDING} ${ATTENDING > 0 ? '' : `${guestsLabel(PENDING)} `}sans réponse`);
  }
  if (ATTENDING > 0) {
    parts.unshift(
      `${ATTENDING} ${guestsLabel(ATTENDING)} qui ${ATTENDING > 1 ? 'viennent' : 'vient'}`,
    );
  }
  return list.format(parts);
}

type QuotePrice = Pick<Quote, 'fixedPriceInCents' | 'pricePerPersonInCents'>;

export const quoteTotal = (
  { fixedPriceInCents, pricePerPersonInCents }: QuotePrice,
  people: number,
): number => fixedPriceInCents + pricePerPersonInCents * people;

const findSelectedQuote = ({ quotes, selectedQuoteId }: BudgetItem): Quote | undefined =>
  quotes.find(({ id }) => id === selectedQuoteId);

export function itemForecast(item: BudgetItem, people: number): number | null {
  const selected = findSelectedQuote(item);
  return selected ? quoteTotal(selected, people) : item.estimateInCents;
}

export function totalForecast(items: BudgetItem[], people: number) {
  const known = items.map((item) => itemForecast(item, people)).filter((cents) => cents !== null);
  return {
    totalInCents: known.reduce((total, cents) => total + cents, 0),
    missingCount: items.length - known.length,
  };
}

export const formatForecast = (cents: number | null): string =>
  cents === null ? 'À estimer' : formatAmount(cents);

export const describeMissingAmounts = (count: number): string =>
  count === 1
    ? 'Une dépense n’a pas encore de montant : elle manque au total.'
    : `${count} dépenses n’ont pas encore de montant : elles manquent au total.`;

export const hasQuotes = (items: BudgetItem[]): boolean =>
  items.some(({ quotes }) => quotes.length > 0);

export const dependsOnPeople = (items: BudgetItem[]): boolean =>
  items.some(({ quotes }) => quotes.some(({ pricePerPersonInCents }) => pricePerPersonInCents > 0));

export function describeQuotePrice(
  { fixedPriceInCents, pricePerPersonInCents }: QuotePrice,
  people: number,
): string {
  if (pricePerPersonInCents === 0) return 'Prix fixe';
  const perPerson = `${formatAmount(pricePerPersonInCents)} × ${people} personnes`;
  return fixedPriceInCents === 0 ? perPerson : `${formatAmount(fixedPriceInCents)} + ${perPerson}`;
}

export function describeForecastSource(item: BudgetItem, people: number): string {
  const selected = findSelectedQuote(item);
  if (selected) {
    const { vendorName, pricePerPersonInCents } = selected;
    return pricePerPersonInCents === 0
      ? vendorName
      : `${vendorName}, ${describeQuotePrice(selected, people)}`;
  }

  const count = item.quotes.length;
  const quotes = count === 1 ? '1 devis à étudier' : `${count} devis à comparer`;
  if (item.estimateInCents === null) return count === 0 ? 'Ni estimation ni devis' : quotes;
  return count === 0 ? 'Estimation' : `Estimation, ${quotes}`;
}
