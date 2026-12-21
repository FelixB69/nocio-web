'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Wordmark } from '@/components/wordmark';
import type { Ticket } from '@/lib/api/types';
import { useBoard } from '../hooks/use-board';
import { useFlushDeletions } from '../hooks/use-flush-deletions';
import { useTicketActions } from '../hooks/use-ticket-actions';
import { focusAfterDeletion } from '../lib/focus';
import { BoardColumns } from './board-columns';
import { BoardError, StaleBoardNotice } from './board-error';
import { BoardSkeleton } from './board-skeleton';
import { TicketDialog } from './ticket-dialog';

/** No ticket: a new one. The last value stays while the dialog closes. */
interface Editor {
  readonly open: boolean;
  readonly ticket?: Ticket;
}

export function BoardView() {
  const { board, serverBoard, isError, isFetching, refetch } = useBoard();
  const actions = useTicketActions();
  const [editor, setEditor] = useState<Editor>({ open: false });
  useFlushDeletions();

  const openNew = () => setEditor({ open: true });
  const remove = (ticket: Ticket) => {
    actions.remove(ticket);
    if (board) focusAfterDeletion(board, ticket);
  };
  const retry = { retrying: isFetching, onRetry: () => void refetch() };

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <h1>
          <Wordmark />
        </h1>
        <Button onClick={openNew} disabled={!board}>
          <Plus aria-hidden />
          Nouveau ticket
        </Button>
      </header>

      <main>
        {board && serverBoard ? (
          <>
            {isError && <StaleBoardNotice {...retry} />}
            <BoardColumns
              board={board}
              draggable
              emptyStates={{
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
              }}
              onMove={(id, target) => actions.move(serverBoard, board, id, target)}
              onEdit={(ticket) => setEditor({ open: true, ticket })}
              onDelete={remove}
            />
            <TicketDialog
              {...editor}
              onClose={() => setEditor((current) => ({ ...current, open: false }))}
              onSubmit={(values) =>
                editor.ticket ? actions.update(editor.ticket, values) : actions.create(values)
              }
              onDelete={remove}
            />
          </>
        ) : isError ? (
          <BoardError {...retry} />
        ) : (
          <BoardSkeleton />
        )}
      </main>
    </>
  );
}
