import type { BudgetItem } from '@/lib/api/types';
import { formatAmount } from '@/lib/amounts';
import { itemForecast, totalForecast } from './forecast';
import { applySelection, type QuoteSelection } from './pending-changes';

export interface Simulation {
  readonly people: number | null;
  readonly choices: readonly QuoteSelection[];
}

interface CurrentBudget {
  readonly items: BudgetItem[];
  readonly people: number;
}

export type SimulatedBudget = ReturnType<typeof simulateBudget>;

export const NO_CHANGE: Simulation = { people: null, choices: [] };

export const chooseQuote = (simulation: Simulation, choice: QuoteSelection): Simulation => ({
  ...simulation,
  choices: [...simulation.choices.filter(({ itemId }) => itemId !== choice.itemId), choice],
});

const isChange = (items: BudgetItem[], { itemId, quoteId }: QuoteSelection): boolean =>
  items.some(
    ({ id, quotes, selectedQuoteId }) =>
      id === itemId &&
      quoteId !== selectedQuoteId &&
      (quoteId === null || quotes.some((quote) => quote.id === quoteId)),
  );

export function simulateBudget(current: CurrentBudget, simulation: Simulation) {
  const people = simulation.people ?? current.people;
  const changedChoices = simulation.choices.filter((choice) => isChange(current.items, choice));
  const simulatedItems = changedChoices.reduce(applySelection, current.items);
  const { totalInCents, missingCount } = totalForecast(simulatedItems, people);

  return {
    items: simulatedItems.map((item, index) => {
      const forecastInCents = itemForecast(item, people);
      const currentInCents = itemForecast(current.items[index]!, current.people);
      return {
        item,
        forecastInCents,
        differenceInCents: (forecastInCents ?? 0) - (currentInCents ?? 0),
      };
    }),
    people,
    totalInCents,
    differenceInCents: totalInCents - totalForecast(current.items, current.people).totalInCents,
    missingCount,
    changedChoices,
    keptTotalInCents: totalForecast(simulatedItems, current.people).totalInCents,
  };
}

export function describeComparison(differenceInCents: number): string {
  if (differenceInCents === 0) return 'Comme votre budget actuel';
  const direction = differenceInCents > 0 ? 'plus' : 'moins';
  return `${formatAmount(Math.abs(differenceInCents))} de ${direction} que votre budget actuel`;
}

export function describeRemaining(remainingInCents: number): string {
  if (remainingInCents === 0) return 'Pile votre maximum';
  const position = remainingInCents > 0 ? 'sous' : 'au-dessus de';
  return `${formatAmount(Math.abs(remainingInCents))} ${position} votre maximum`;
}

export function describeKeptBudget(
  { changedChoices, people, keptTotalInCents }: SimulatedBudget,
  currentPeople: number,
): string {
  const hasOtherPeople = people !== currentPeople;
  if (changedChoices.length === 0) {
    return hasOtherPeople
      ? 'Le nombre de personnes ne s’enregistre pas : le budget suit votre liste d’invités.'
      : 'Choisissez un autre devis ou changez le nombre de personnes.';
  }
  const outcome = `Votre budget passera à ${formatAmount(keptTotalInCents)}`;
  return hasOtherPeople
    ? `${outcome} : il compte les ${currentPeople} personnes de votre liste, pas les ${people} de l’essai.`
    : `${outcome}.`;
}
