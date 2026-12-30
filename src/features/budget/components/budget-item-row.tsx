'use client';

import { ChevronDown } from 'lucide-react';
import { useId } from 'react';
import type { BudgetItem, Quote } from '@/lib/api/types';
import { budgetItemButtonId } from '../lib/focus';
import { describeForecastSource, formatForecast, itemForecast } from '../lib/forecast';
import { QuoteChoices } from './quote-choices';

interface BudgetItemRowProps {
  readonly item: BudgetItem;
  readonly people: number;
  readonly isOpen: boolean;
  readonly onToggle: () => void;
  readonly onEdit: () => void;
  readonly onAddQuote: () => void;
  readonly onEditQuote: (quote: Quote) => void;
  readonly onSelectQuote: (quoteId: string | null) => void;
}

export function BudgetItemRow({
  item,
  people,
  isOpen,
  onToggle,
  onEdit,
  onAddQuote,
  onEditQuote,
  onSelectQuote,
}: BudgetItemRowProps) {
  const detailsId = useId();

  return (
    <li className="border-b py-1 last:border-b-0">
      <button
        id={budgetItemButtonId(item.id)}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? detailsId : undefined}
        onClick={onToggle}
        className="group -mx-3 flex min-h-18 w-[calc(100%+1.5rem)] cursor-pointer items-center gap-3 rounded-box px-3 py-1.5 text-left transition-colors hover:bg-neutral/60"
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="font-semibold wrap-anywhere">{item.name}</span>
          <span className="text-sm wrap-anywhere text-secondary">
            {describeForecastSource(item, people)}
          </span>
        </span>
        <span className="ml-auto shrink-0 font-semibold tabular-nums">
          {formatForecast(itemForecast(item, people))}
        </span>
        <ChevronDown
          className="size-5 shrink-0 transition-transform group-aria-expanded:rotate-180"
          aria-hidden
        />
      </button>

      {isOpen && (
        <div id={detailsId} className="flex flex-col gap-3 pb-4">
          {item.quotes.length === 0 ? (
            <p className="text-secondary">
              Aucun devis pour l&apos;instant. Le premier comptera tout de suite dans le total.
            </p>
          ) : (
            <QuoteChoices
              item={item}
              people={people}
              onSelectQuote={onSelectQuote}
              onEditQuote={onEditQuote}
            >
              <legend className="font-semibold">
                Quel devis retenez-vous<span className="sr-only"> pour « {item.name} »</span> ?
              </legend>
              <p className="text-sm text-secondary">Son montant compte dans le total prévu.</p>
            </QuoteChoices>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-neutral" onClick={onAddQuote}>
              Ajouter un devis
            </button>
            <button type="button" className="btn btn-ghost" onClick={onEdit}>
              <span>
                Modifier<span className="max-sm:sr-only"> la dépense</span>
              </span>
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
