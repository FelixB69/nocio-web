import { Pencil } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import type { BudgetItem, Quote } from '@/lib/api/types';
import { formatAmount } from '@/lib/amounts';
import { describeQuotePrice, formatForecast, quoteTotal } from '../lib/forecast';

interface QuoteChoicesProps {
  readonly item: BudgetItem;
  readonly people: number;
  readonly onSelectQuote: (quoteId: string | null) => void;
  readonly onEditQuote?: (quote: Quote) => void;
  readonly children: ReactNode;
}

export function QuoteChoices({
  item: { quotes, selectedQuoteId, estimateInCents },
  people,
  onSelectQuote,
  onEditQuote,
  children,
}: QuoteChoicesProps) {
  const groupName = useId();

  return (
    <fieldset className="flex flex-col">
      {children}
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
          {onEditQuote && (
            <button
              type="button"
              className="btn -mr-4 btn-square btn-ghost"
              aria-label={`Modifier le devis de ${quote.vendorName}`}
              onClick={() => onEditQuote(quote)}
            >
              <Pencil className="size-4" aria-hidden />
            </button>
          )}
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
        {onEditQuote && <span className="w-8" aria-hidden />}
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
