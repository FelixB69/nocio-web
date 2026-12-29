'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { LoadError, StaleNotice } from '@/components/load-error';
import { CategoryFilter } from '@/features/categories/components/category-filter';
import { CategoryManager } from '@/features/categories/components/category-manager';
import { useCategories } from '@/features/categories/hooks/use-categories';
import { useCategoryFilter } from '@/features/categories/hooks/use-category-filter';
import { filterByCategory } from '@/features/categories/lib/categories';
import { Countdown } from '@/features/wedding/components/countdown';
import type { Ticket } from '@/lib/api/types';
import { useBoard } from '../hooks/use-board';
import { useTicketActions, type TicketValues } from '../hooks/use-ticket-actions';
import { focusAfterDeletion } from '../lib/focus';
import { BoardColumns } from './board-columns';
import { BoardHeader } from './board-header';
import { BoardSkeleton } from './board-skeleton';
import { TicketDialog } from './ticket-dialog';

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

  const filter = categories?.find(({ id }) => id === filterId) ?? null;
  const filterLoading = filterId !== null && !categories && !categoriesFailed;
  const retry = { retrying: isFetching, onRetry: () => void refetch() };

  if (!board || !serverBoard || filterLoading) {
    return (
      <>
        <BoardHeader disabled />
        <Countdown />
        <main className="pt-5 max-md:pb-20">
          {isError && !board ? (
            <LoadError title="Le tableau n'a pas pu être chargé" {...retry}>
              Nocio ne répond pas. Vos tickets ne sont pas perdus : réessayez dans un instant.
            </LoadError>
          ) : (
            <BoardSkeleton />
          )}
        </main>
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
      <Countdown />
      <main className="flex flex-col gap-4 pt-5 max-md:pb-20">
        {isError && (
          <StaleNotice {...retry}>
            Nocio ne répond pas : ce tableau n&apos;est peut-être plus à jour.
          </StaleNotice>
        )}
        <CategoryFilter categories={categories ?? []} active={filter} onChange={setFilterId} />
        <p role="status" className="px-6 text-sm text-secondary empty:hidden">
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
                    <div className="flex flex-col items-start gap-3">
                      <p>Rien à faire pour l&apos;instant. Par quoi voulez-vous commencer ?</p>
                      <button type="button" className="btn btn-neutral" onClick={openNew}>
                        Créer un ticket
                      </button>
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
