'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { CategoryFilter } from '@/features/categories/components/category-filter';
import { CategoryManager } from '@/features/categories/components/category-manager';
import { useCategories } from '@/features/categories/hooks/use-categories';
import { useCategoryFilter } from '@/features/categories/hooks/use-category-filter';
import { filterByCategory } from '@/features/categories/lib/categories';
import type { Ticket } from '@/lib/api/types';
import { useBoard } from '../hooks/use-board';
import { useFlushDeletions } from '../hooks/use-flush-deletions';
import { useTicketActions, type TicketValues } from '../hooks/use-ticket-actions';
import { focusAfterDeletion } from '../lib/focus';
import { BoardColumns } from './board-columns';
import { BoardError, StaleBoardNotice } from './board-error';
import { BoardHeader } from './board-header';
import { BoardSkeleton } from './board-skeleton';
import { TicketDialog } from './ticket-dialog';

/** No ticket: a new one. The last value stays while the dialog closes. */
interface Editor {
  readonly open: boolean;
  readonly ticket?: Ticket;
}

export function BoardView() {
  const { board, serverBoard, isError, isFetching, refetch } = useBoard();
  const { categories, isError: categoriesFailed } = useCategories();
  const [filterId, setFilterId] = useCategoryFilter();
  const actions = useTicketActions();
  const [editor, setEditor] = useState<Editor>({ open: false });
  const [managing, setManaging] = useState(false);
  useFlushDeletions();

  // An unknown category, deleted since for instance, filters nothing.
  const filter = categories?.find(({ id }) => id === filterId) ?? null;
  // Otherwise the whole board would flash before the filter applies.
  const filterLoading = filterId !== null && !categories && !categoriesFailed;
  const retry = { retrying: isFetching, onRetry: () => void refetch() };

  if (!board || !serverBoard || filterLoading) {
    return (
      <>
        <BoardHeader disabled />
        <main>{isError && !board ? <BoardError {...retry} /> : <BoardSkeleton />}</main>
      </>
    );
  }

  const openNew = () => setEditor({ open: true });
  const submit = (values: TicketValues) => {
    if (editor.ticket) return actions.update(editor.ticket, values);
    actions.create(values);
    if (filter && values.category?.id !== filter.id) {
      toast.success('Ticket créé', { description: `Le filtre « ${filter.name} » le masque.` });
    }
  };
  const remove = (ticket: Ticket) => {
    actions.remove(ticket);
    focusAfterDeletion(filterByCategory(board, filter?.id ?? null), ticket);
  };

  return (
    <>
      <BoardHeader onNewTicket={openNew} onManageCategories={() => setManaging(true)} />
      <main className="flex flex-col gap-3">
        {isError && <StaleBoardNotice {...retry} />}
        <CategoryFilter categories={categories ?? []} active={filter} onChange={setFilterId} />
        <p role="status" className="px-4 text-sm text-muted-foreground empty:hidden sm:px-6">
          {filter && 'Pour déplacer des tickets, affichez toutes les catégories.'}
        </p>

        <BoardColumns
          board={board}
          categoryId={filter?.id ?? null}
          draggable={filter === null}
          emptyStates={
            filter
              ? {
                  TODO: `Aucun ticket « ${filter.name} » à faire.`,
                  IN_PROGRESS: `Aucun ticket « ${filter.name} » en cours.`,
                  DONE: `Aucun ticket « ${filter.name} » réalisé.`,
                }
              : {
                  TODO: (
                    <div className="flex flex-col items-center gap-3">
                      <p>Rien à faire pour l&apos;instant. Par quoi voulez-vous commencer ?</p>
                      <Button variant="outline" onClick={openNew}>
                        <Plus aria-hidden />
                        Créer un ticket
                      </Button>
                    </div>
                  ),
                  IN_PROGRESS: 'Déplacez ici un ticket dès que vous vous en occupez.',
                  DONE: 'Les tickets terminés arrivent ici.',
                }
          }
          onMove={(id, target) => actions.move(serverBoard, board, id, target)}
          onEdit={(ticket) => setEditor({ open: true, ticket })}
          onDelete={remove}
        />
      </main>

      <TicketDialog
        {...editor}
        defaultCategory={filter}
        onClose={() => setEditor((current) => ({ ...current, open: false }))}
        onSubmit={submit}
        onDelete={remove}
      />
      <CategoryManager
        open={managing}
        categories={categories ?? []}
        board={board}
        onClose={() => setManaging(false)}
      />
    </>
  );
}
