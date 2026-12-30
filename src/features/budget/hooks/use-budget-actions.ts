import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api/client';
import type {
  AddQuoteInput,
  BudgetItem,
  CreateBudgetItemInput,
  Quote,
  UpdateBudgetItemInput,
  UpdateQuoteInput,
} from '@/lib/api/types';
import { unwrap } from '@/lib/api/unwrap';
import { deleteWithUndo } from '@/lib/delete-with-undo';
import { writeScope } from '@/lib/write-scope';
import {
  budgetItemDeletions,
  quoteDeletions,
  sendBudgetItemDeletion,
  sendQuoteDeletion,
} from '../lib/budget-deletions';
import {
  applySelection,
  hideDeletedQuotes,
  parseQuoteDeletionKey,
  quoteDeletionKey,
  type QuoteInItem,
  type QuoteSelection,
} from '../lib/pending-changes';
import { budgetKeys } from './budget-keys';

interface BudgetItemUpdate {
  readonly itemId: string;
  readonly changes: UpdateBudgetItemInput;
}

interface NewQuoteInItem {
  readonly itemId: string;
  readonly quote: AddQuoteInput;
}

interface QuoteUpdate extends QuoteInItem {
  readonly changes: UpdateQuoteInput;
}

const patchBudgetItem = ({ itemId, changes }: BudgetItemUpdate) =>
  unwrap(api.PATCH('/budget-items/{id}', { params: { path: { id: itemId } }, body: changes }));

export function useBudgetActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: budgetKeys.all });
  const changeItems = async (change: (items: BudgetItem[]) => BudgetItem[]) => {
    await queryClient.cancelQueries({ queryKey: budgetKeys.all });
    queryClient.setQueryData<BudgetItem[]>(budgetKeys.all, (items) => items && change(items));
  };

  const sendQuoteDeletionsNow = (itemId: string) =>
    [...quoteDeletions.getSnapshot().keys()]
      .filter((key) => parseQuoteDeletionKey(key).itemId === itemId)
      .forEach((key) => quoteDeletions.sendNow(key));

  const createItem = useMutation({
    scope: writeScope,
    mutationFn: (body: CreateBudgetItemInput) => unwrap(api.POST('/budget-items', { body })),
    onSuccess: refresh,
  });

  const updateItem = useMutation({
    scope: writeScope,
    mutationFn: patchBudgetItem,
    onSuccess: refresh,
  });

  const selectQuote = useMutation({
    mutationKey: budgetKeys.selections,
    scope: writeScope,
    mutationFn: ({ itemId, quoteId }: QuoteSelection) =>
      patchBudgetItem({ itemId, changes: { selectedQuoteId: quoteId } }),
    onSuccess: (_, selection) => changeItems((items) => applySelection(items, selection)),
    onError: (error) =>
      toast.error("Votre choix n'a pas été enregistré", { description: error.message }),
    onSettled: () => {
      const isLast = queryClient.isMutating({ mutationKey: budgetKeys.selections }) === 1;
      if (isLast) void refresh();
    },
  });

  const keepQuotes = useMutation({
    scope: writeScope,
    mutationFn: async (selections: readonly QuoteSelection[]) => {
      for (const { itemId, quoteId } of selections) {
        await patchBudgetItem({ itemId, changes: { selectedQuoteId: quoteId } });
      }
    },
    onSettled: refresh,
  });

  const itemDeletion = useMutation({
    scope: writeScope,
    mutationFn: sendBudgetItemDeletion,
    onSuccess: (_, id) => changeItems((items) => items.filter((item) => item.id !== id)),
    onError: (error) =>
      toast.error("La dépense n'a pas été supprimée", { description: error.message }),
    onSettled: (_data, _error, id) => {
      budgetItemDeletions.settle(id);
      void refresh();
    },
  });

  const addQuote = useMutation({
    scope: writeScope,
    mutationFn: ({ itemId, quote }: NewQuoteInItem) =>
      unwrap(
        api.POST('/budget-items/{id}/quotes', { params: { path: { id: itemId } }, body: quote }),
      ),
    onSuccess: refresh,
  });

  const updateQuote = useMutation({
    scope: writeScope,
    mutationFn: ({ itemId, quoteId, changes }: QuoteUpdate) =>
      unwrap(
        api.PATCH('/budget-items/{id}/quotes/{quoteId}', {
          params: { path: { id: itemId, quoteId } },
          body: changes,
        }),
      ),
    onSuccess: refresh,
  });

  const quoteDeletion = useMutation({
    scope: writeScope,
    mutationFn: sendQuoteDeletion,
    onSuccess: (_, key) =>
      changeItems((items) => items.map((item) => hideDeletedQuotes(item, new Set([key])))),
    onError: (error) =>
      toast.error("Le devis n'a pas été supprimé", { description: error.message }),
    onSettled: (_data, _error, key) => {
      quoteDeletions.settle(key);
      void refresh();
    },
  });

  return {
    createItem: createItem.mutateAsync,
    updateItem: updateItem.mutateAsync,
    selectQuote: selectQuote.mutate,
    keepQuotes,
    addQuote: (quoteInItem: NewQuoteInItem) => {
      sendQuoteDeletionsNow(quoteInItem.itemId);
      return addQuote.mutateAsync(quoteInItem);
    },
    updateQuote: updateQuote.mutateAsync,
    removeItem: ({ id, name }: Pick<BudgetItem, 'id' | 'name'>) =>
      deleteWithUndo({
        deletions: budgetItemDeletions,
        id,
        message: 'Dépense supprimée',
        description: name,
        send: () => itemDeletion.mutate(id),
      }),
    removeQuote: (
      itemId: string,
      { id: quoteId, vendorName }: Pick<Quote, 'id' | 'vendorName'>,
    ) => {
      const key = quoteDeletionKey({ itemId, quoteId });
      deleteWithUndo({
        deletions: quoteDeletions,
        id: key,
        message: 'Devis supprimé',
        description: vendorName,
        send: () => quoteDeletion.mutate(key),
      });
    },
  };
}
