'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LoadError, StaleNotice } from '@/components/load-error';
import type { BudgetItem, Quote } from '@/lib/api/types';
import { formatAmount } from '@/lib/amounts';
import { findChanges } from '@/lib/find-changes';
import { focusIfLost } from '@/lib/focus-if-lost';
import { useBudget } from '../hooks/use-budget';
import { useBudgetActions } from '../hooks/use-budget-actions';
import { BUDGET_HEADING_ID, budgetItemButtonId } from '../lib/focus';
import { dependsOnPeople, describeMissingAmounts, hasQuotes } from '../lib/forecast';
import type { BudgetItemFormValues, QuoteFormValues } from '../schemas/budget-forms.schema';
import { BudgetItemDialog } from './budget-item-dialog';
import { BudgetItemRow } from './budget-item-row';
import { BudgetLayout, BudgetSkeleton } from './budget-layout';
import { BudgetTiles } from './budget-tiles';
import { MaxBudgetDialog } from './max-budget-dialog';
import { QuoteDialog } from './quote-dialog';

interface ItemEditor {
  readonly open: boolean;
  readonly item?: BudgetItem;
}

interface QuoteEditor {
  readonly open: boolean;
  readonly item: BudgetItem;
  readonly quote?: Quote;
}

const close = <T extends { readonly open: boolean }>(editor: T): T => ({ ...editor, open: false });

export function BudgetView() {
  const { budget, isError, isFetching, refetch } = useBudget();
  const actions = useBudgetActions();
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
  const [itemEditor, setItemEditor] = useState<ItemEditor>({ open: false });
  const [quoteEditor, setQuoteEditor] = useState<QuoteEditor | null>(null);
  const [isEditingMaximum, setIsEditingMaximum] = useState(false);
  const retry = { retrying: isFetching, onRetry: () => void refetch() };

  if (!budget) {
    if (!isError) return <BudgetSkeleton />;
    return (
      <BudgetLayout>
        <LoadError title="Le budget n'a pas pu être chargé" {...retry}>
          Nocio ne répond pas. Vos devis ne sont pas perdus : réessayez dans un instant.
        </LoadError>
      </BudgetLayout>
    );
  }

  const { items, people, peopleDetail, maxBudgetInCents, totalInCents, missingCount } = budget;
  const add = () => setItemEditor({ open: true });
  const closeQuoteEditor = () => setQuoteEditor((current) => current && close(current));

  const toggle = (id: string) => {
    const next = new Set(openIds);
    if (!next.delete(id)) next.add(id);
    setOpenIds(next);
  };

  const saveItem = async (values: BudgetItemFormValues) => {
    const { item } = itemEditor;
    if (!item) {
      const { id } = await actions.createItem(values);
      setOpenIds((current) => new Set(current).add(id));
      return;
    }
    const changes = findChanges<BudgetItemFormValues>(item, values);
    if (changes) await actions.updateItem({ itemId: item.id, changes });
  };

  const saveQuote = async ({ item, quote }: QuoteEditor, values: QuoteFormValues) => {
    if (!quote) {
      await actions.addQuote({ itemId: item.id, quote: values });
      return;
    }
    const changes = findChanges<QuoteFormValues>(quote, values);
    if (changes) await actions.updateQuote({ itemId: item.id, quoteId: quote.id, changes });
  };

  return (
    <>
      <BudgetLayout
        title={totalInCents > 0 ? `${formatAmount(totalInCents)} prévus` : 'Budget'}
        onAdd={add}
      >
        {isError && (
          <StaleNotice {...retry}>
            Nocio ne répond pas : ce budget n&apos;est peut-être plus à jour.
          </StaleNotice>
        )}
        <BudgetTiles
          maxBudgetInCents={maxBudgetInCents}
          totalInCents={totalInCents}
          onEdit={() => setIsEditingMaximum(true)}
        />
        {items.length === 0 ? (
          <div className="flex flex-col items-start gap-3 text-secondary">
            <p>
              Aucune dépense pour l&apos;instant. Ajoutez la salle ou le traiteur, puis les devis
              reçus : Nocio fait le total.
            </p>
            <button type="button" className="btn btn-primary" onClick={add}>
              Ajouter une dépense
            </button>
          </div>
        ) : (
          <>
            {dependsOnPeople(items) && (
              <p>
                On compte <strong className="font-semibold">{people} personnes</strong> :{' '}
                {peopleDetail}.{' '}
                <Link href="/invites" className="link font-semibold whitespace-nowrap link-primary">
                  Voir les invités
                </Link>
              </p>
            )}
            {missingCount > 0 && (
              <p className="text-sm text-secondary">{describeMissingAmounts(missingCount)}</p>
            )}
            {hasQuotes(items) && (
              <Link href="/budget/simulation" className="btn self-start btn-neutral">
                Simuler d&apos;autres choix
              </Link>
            )}
            <ul aria-label="Dépenses du mariage" className="-mt-3 flex flex-col">
              {items.map((item) => (
                <BudgetItemRow
                  key={item.id}
                  item={item}
                  people={people}
                  isOpen={openIds.has(item.id)}
                  onToggle={() => toggle(item.id)}
                  onEdit={() => setItemEditor({ open: true, item })}
                  onAddQuote={() => setQuoteEditor({ open: true, item })}
                  onEditQuote={(quote) => setQuoteEditor({ open: true, item, quote })}
                  onSelectQuote={(quoteId) => actions.selectQuote({ itemId: item.id, quoteId })}
                />
              ))}
            </ul>
          </>
        )}
      </BudgetLayout>

      <BudgetItemDialog
        {...itemEditor}
        onClose={() => setItemEditor(close)}
        onSubmit={saveItem}
        onDelete={(item) => {
          actions.removeItem(item);
          focusIfLost(BUDGET_HEADING_ID);
        }}
      />
      {quoteEditor && (
        <QuoteDialog
          {...quoteEditor}
          people={people}
          onClose={closeQuoteEditor}
          onSubmit={(values) => saveQuote(quoteEditor, values)}
          onDelete={(quote) => {
            actions.removeQuote(quoteEditor.item.id, quote);
            focusIfLost(budgetItemButtonId(quoteEditor.item.id));
          }}
        />
      )}
      <MaxBudgetDialog
        open={isEditingMaximum}
        maxBudgetInCents={maxBudgetInCents}
        onClose={() => setIsEditingMaximum(false)}
      />
    </>
  );
}
