'use client';

import { ChevronDown, Pencil } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import type { BudgetItem, Quote } from '@/lib/api/types';
import { formatAmount } from '@/lib/amounts';
import { budgetItemButtonId } from '../lib/focus';
import {
  describeForecastSource,
  describeQuotePrice,
  itemForecast,
  quoteTotal,
} from '../lib/forecast';

const formatForecast = (cents: number | null): string =>
  cents === null ? 'À estimer' : formatAmount(cents);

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
              onEditQuote={onEditQuote}
              onSelectQuote={onSelectQuote}
            />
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

type QuoteChoicesProps = Pick<
  BudgetItemRowProps,
  'item' | 'people' | 'onEditQuote' | 'onSelectQuote'
>;

function QuoteChoices({ item, people, onEditQuote, onSelectQuote }: QuoteChoicesProps) {
  const groupName = useId();
  const { name, quotes, selectedQuoteId, estimateInCents } = item;

  return (
    <fieldset className="flex flex-col">
      <legend className="font-semibold">
        Quel devis retenez-vous<span className="sr-only"> pour « {name} »</span> ?
      </legend>
      <p className="text-sm text-secondary">Son montant compte dans le total prévu.</p>
      {quotes.map((quote) => (
        <Choice
          key={quote.id}
          groupName={groupName}
          label={quote.vendorName}
          detail={describeQuotePrice(quote, people)}
          amount={formatAmount(quoteTotal(quote, people))}
          checked={quote.id === selectedQuoteId}
          onSelect={() => onSelectQuote(quote.id)}
        >
          <button
            type="button"
            className="btn -mr-4 btn-square btn-ghost"
            aria-label={`Modifier le devis de ${quote.vendorName}`}
            onClick={() => onEditQuote(quote)}
          >
            <Pencil className="size-4" aria-hidden />
          </button>
        </Choice>
      ))}
      <Choice
        groupName={groupName}
        label="Pas encore décidé"
        detail={
          estimateInCents === null ? 'Rien ne compte dans le total' : 'Votre estimation compte'
        }
        amount={formatForecast(estimateInCents)}
        checked={selectedQuoteId === null}
        onSelect={() => onSelectQuote(null)}
      >
        <span className="w-8" aria-hidden />
      </Choice>
    </fieldset>
  );
}

interface ChoiceProps {
  readonly groupName: string;
  readonly label: string;
  readonly detail: string;
  readonly amount: string;
  readonly checked: boolean;
  readonly onSelect: () => void;
  readonly children: ReactNode;
}

function Choice({ groupName, label, detail, amount, checked, onSelect, children }: ChoiceProps) {
  return (
    <div className="flex items-center">
      <label className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3.5 py-1.5">
        <input
          type="radio"
          name={groupName}
          checked={checked}
          onChange={onSelect}
          className="radio shrink-0 radio-primary"
        />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="wrap-anywhere">{label}</span>
          <span className="text-sm text-secondary">{detail}</span>
        </span>
        <span className="ml-auto shrink-0 tabular-nums">{amount}</span>
      </label>
      {children}
    </div>
  );
}
