'use client';

import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { LoadError, StaleNotice } from '@/components/load-error';
import { CategoryManager } from '@/features/categories/components/category-manager';
import { useCategories } from '@/features/categories/hooks/use-categories';
import type { Category, MoveTicketInput, Ticket, TicketStatus } from '@/lib/api/types';
import { useSearchParam } from '@/lib/use-search-param';
import { useToday } from '@/lib/use-today';
import { useBoard } from '../hooks/use-board';
import { useTicketActions, type TicketValues } from '../hooks/use-ticket-actions';
import { filterTickets, findTicket } from '../lib/board-operations';
import { isLate } from '../lib/due-date';
import { focusNextTicket } from '../lib/focus';
import { matchesFilter } from '../lib/ticket-filter';
import { BoardColumns } from './board-columns';
import { BoardFilters } from './board-filters';
import { BoardHeader } from './board-header';
import { BoardSkeleton } from './board-skeleton';
import { BoardSummary } from './board-summary';
import { TicketDialog } from './ticket-dialog';

interface Editor {
  readonly open: boolean;
  readonly ticket?: Ticket;
}

export function BoardView() {
  const { board, serverBoard, isError, isFetching, refetch } = useBoard();
  const { categories, isError: categoriesFailed } = useCategories();
  const [categoryId, setCategoryId] = useSearchParam('categorie');
  const [late, setLate] = useSearchParam('retard');
  const today = useToday();
  const actions = useTicketActions();
  const [editor, setEditor] = useState<Editor>({ open: false });
  const [managing, setManaging] = useState(false);

  const category = categories?.find(({ id }) => id === categoryId) ?? null;
  const lateOnly = late !== null;
  const filterLoading = categoryId !== null && !categories && !categoriesFailed;
  const retry = { retrying: isFetching, onRetry: () => void refetch() };

  if (!board || !serverBoard || filterLoading) {
    return (
      <>
        <BoardHeader disabled />
        <BoardSummary />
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

  const filter = { categoryId: category?.id ?? null, lateOnly };
  const isShown = (ticket: Ticket) => matchesFilter(ticket, filter, today);
  const hasLate = board.columns.some(({ tickets }) =>
    tickets.some((ticket) => isLate(ticket, today)),
  );
  const filtered = category !== null || lateOnly;

  const openNew = () => setEditor({ open: true });
  const submit = (values: TicketValues) => {
    if (editor.ticket) return actions.update(editor.ticket, values);
    actions.create(values);
    const hiddenByCategory = category !== null && values.category?.id !== category.id;
    const hiddenByLate = lateOnly && !isLate({ dueDate: values.dueDate, status: 'TODO' }, today);
    if (hiddenByCategory || hiddenByLate) {
      const name = hiddenByCategory ? category.name : 'En retard';
      toast.success('Ticket créé', { description: `Le filtre « ${name} » le masque.` });
    }
  };
  const remove = (ticket: Ticket) => {
    actions.remove(ticket);
    focusNextTicket(filterTickets(board, isShown), ticket);
  };
  const move = (id: string, target: MoveTicketInput) => {
    actions.move(serverBoard, board, id, target);
    const ticket = findTicket(board, id);
    if (ticket && !isShown({ ...ticket, status: target.status })) {
      focusNextTicket(filterTickets(board, isShown), ticket);
    }
  };

  return (
    <>
      <BoardHeader onNewTicket={openNew} onManageCategories={() => setManaging(true)} />
      <BoardSummary />
      <main className="flex flex-col gap-4 pt-5 max-md:pb-20">
        {isError && (
          <StaleNotice {...retry}>
            Nocio ne répond pas : ce tableau n&apos;est peut-être plus à jour.
          </StaleNotice>
        )}
        <BoardFilters
          categories={categories ?? []}
          category={category}
          hasLate={hasLate}
          lateOnly={lateOnly}
          onCategoryChange={setCategoryId}
          onLateOnlyChange={(next) => setLate(next ? '1' : null)}
        />
        <BoardColumns
          board={board}
          isShown={isShown}
          emptyStates={filtered ? describeEmptyColumns(category, lateOnly) : firstSteps(openNew)}
          onMove={move}
          onEdit={(ticket) => setEditor({ open: true, ticket })}
          onDelete={remove}
        />
      </main>

      <TicketDialog
        {...editor}
        defaultCategory={category}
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

function describeEmptyColumns(
  category: Category | null,
  lateOnly: boolean,
): Record<TicketStatus, ReactNode> {
  const none = category ? `Aucun ticket « ${category.name} »` : 'Aucun ticket';
  if (lateOnly) {
    return {
      TODO: `${none} en retard.`,
      IN_PROGRESS: `${none} en retard.`,
      DONE: "Un ticket réalisé n'est plus en retard.",
    };
  }
  return { TODO: `${none} à faire.`, IN_PROGRESS: `${none} en cours.`, DONE: `${none} réalisé.` };
}

function firstSteps(onNewTicket: () => void): Record<TicketStatus, ReactNode> {
  return {
    TODO: (
      <div className="flex flex-col items-start gap-3">
        <p>Rien à faire pour l&apos;instant. Par quoi voulez-vous commencer ?</p>
        <button type="button" className="btn btn-neutral" onClick={onNewTicket}>
          Créer un ticket
        </button>
      </div>
    ),
    IN_PROGRESS: 'Déplacez ici un ticket dès que vous vous en occupez.',
    DONE: 'Les tickets terminés arrivent ici.',
  };
}
