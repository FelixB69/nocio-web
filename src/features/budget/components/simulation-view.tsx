'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { LoadError, StaleNotice } from '@/components/load-error';
import { formatAmount, formatDifference } from '@/lib/amounts';
import { focusIfLost } from '@/lib/focus-if-lost';
import { useBudget } from '../hooks/use-budget';
import { useBudgetActions } from '../hooks/use-budget-actions';
import { BUDGET_HEADING_ID } from '../lib/focus';
import {
  dependsOnPeople,
  describeForecastSource,
  describeMissingAmounts,
  formatForecast,
  hasQuotes,
} from '../lib/forecast';
import {
  chooseQuote,
  describeComparison,
  describeKeptBudget,
  describeRemaining,
  NO_CHANGE,
  simulateBudget,
  type SimulatedBudget,
} from '../lib/simulation';
import { QuoteChoices } from './quote-choices';
import { SimulatedPeopleField } from './simulated-people-field';
import { SimulationLayout, SimulationSkeleton } from './simulation-layout';

export function SimulationView() {
  const router = useRouter();
  const { budget, isError, isFetching, refetch } = useBudget();
  const { keepQuotes } = useBudgetActions();
  const [simulation, setSimulation] = useState(NO_CHANGE);
  const retry = { retrying: isFetching, onRetry: () => void refetch() };

  if (!budget) {
    if (!isError) return <SimulationSkeleton />;
    return (
      <SimulationLayout>
        <LoadError title="Le budget n'a pas pu être chargé" {...retry}>
          Nocio ne répond pas. Vos devis ne sont pas perdus : réessayez dans un instant.
        </LoadError>
      </SimulationLayout>
    );
  }

  if (!hasQuotes(budget.items)) {
    return (
      <SimulationLayout>
        <p className="text-secondary">
          Il faut au moins un devis pour simuler. Ajoutez-en un à une dépense de votre budget.
        </p>
        <Link href="/budget" className="btn self-start btn-primary">
          Revenir au budget
        </Link>
      </SimulationLayout>
    );
  }

  const { maxBudgetInCents } = budget;
  const simulated = simulateBudget(budget, simulation);
  const { items, people, totalInCents, missingCount, changedChoices } = simulated;
  const hasChanges = changedChoices.length > 0 || people !== budget.people;

  const keep = () =>
    keepQuotes.mutate(changedChoices, {
      onSuccess: () => {
        toast('Devis gardés');
        router.push('/budget');
      },
    });

  const reset = () => {
    setSimulation(NO_CHANGE);
    keepQuotes.reset();
    focusIfLost(BUDGET_HEADING_ID);
  };

  return (
    <SimulationLayout
      title={`${formatAmount(totalInCents)} simulés`}
      summary={
        <div role="status">
          <p>{describeComparison(simulated.differenceInCents)}</p>
          {maxBudgetInCents !== null && <p>{describeRemaining(maxBudgetInCents - totalInCents)}</p>}
        </div>
      }
    >
      {isError && (
        <StaleNotice {...retry}>
          Nocio ne répond pas : ce budget n&apos;est peut-être plus à jour.
        </StaleNotice>
      )}
      {dependsOnPeople(budget.items) && (
        <SimulatedPeopleField
          people={people}
          currentPeople={budget.people}
          currentDetail={budget.peopleDetail}
          onChange={(next) => setSimulation((current) => ({ ...current, people: next }))}
        />
      )}
      {missingCount > 0 && (
        <p className="text-sm text-secondary">{describeMissingAmounts(missingCount)}</p>
      )}
      <ul aria-label="Dépenses de la simulation" className="-my-2 flex flex-col">
        {items.map((simulatedItem) => (
          <SimulatedItem
            key={simulatedItem.item.id}
            {...simulatedItem}
            people={people}
            onSelectQuote={(quoteId) =>
              setSimulation((current) =>
                chooseQuote(current, { itemId: simulatedItem.item.id, quoteId }),
              )
            }
          />
        ))}
      </ul>
      <div className="flex flex-col gap-3 border-t pt-5">
        <p>{describeKeptBudget(simulated, budget.people)}</p>
        {keepQuotes.error && (
          <p role="alert" className="text-error">
            L&apos;enregistrement s&apos;est arrêté avant la fin. {keepQuotes.error.message} Les
            devis déjà gardés le restent.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary"
            disabled={changedChoices.length === 0 || keepQuotes.isPending}
            onClick={keep}
          >
            {keepQuotes.isPending ? 'Enregistrement…' : 'Garder ces devis'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={!hasChanges || keepQuotes.isPending}
            onClick={reset}
          >
            Tout remettre
          </button>
        </div>
      </div>
    </SimulationLayout>
  );
}

type SimulatedItemProps = SimulatedBudget['items'][number] & {
  readonly people: number;
  readonly onSelectQuote: (quoteId: string | null) => void;
};

function SimulatedItem({
  item,
  forecastInCents,
  differenceInCents,
  people,
  onSelectQuote,
}: SimulatedItemProps) {
  return (
    <li className="flex flex-col gap-1 border-b py-4 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="font-semibold wrap-anywhere">{item.name}</h2>
          {item.quotes.length === 0 && (
            <p className="text-sm text-secondary">{describeForecastSource(item, people)}</p>
          )}
        </div>
        <p className="flex shrink-0 flex-col items-end gap-0.5 tabular-nums">
          <span className="font-semibold">{formatForecast(forecastInCents)}</span>
          {differenceInCents !== 0 && (
            <span className="text-sm text-secondary">{formatDifference(differenceInCents)}</span>
          )}
        </p>
      </div>
      {item.quotes.length > 0 && (
        <QuoteChoices item={item} people={people} onSelectQuote={onSelectQuote}>
          <legend className="sr-only">Devis à essayer pour « {item.name} »</legend>
        </QuoteChoices>
      )}
    </li>
  );
}
