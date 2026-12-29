'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { ReactNode } from 'react';
import type { Ticket, TicketStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { COLUMN_DROP_TARGETS, COLUMN_LABELS, COLUMN_TILES, columnHeadingId } from '../lib/columns';
import type { DropData } from '../lib/drag-and-drop';
import { TicketCard } from './ticket-card';

interface BoardColumnProps {
  readonly status: TicketStatus;
  readonly tickets: Ticket[];
  readonly total: number;
  readonly draggable: boolean;
  readonly highlighted: boolean;
  readonly emptyState: ReactNode;
  readonly onEdit: (ticket: Ticket) => void;
  readonly onDelete: (ticket: Ticket) => void;
}

export function BoardColumn({
  status,
  tickets,
  total,
  draggable,
  highlighted,
  emptyState,
  onEdit,
  onDelete,
}: BoardColumnProps) {
  const { setNodeRef } = useDroppable({
    id: `column-${status}`,
    data: { status } satisfies DropData,
    disabled: !draggable,
  });

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={columnHeadingId(status)}
      className={cn(
        'flex w-[85vw] max-w-sm shrink-0 snap-center flex-col gap-3 rounded-box p-2 transition-colors lg:w-auto lg:max-w-none',
        highlighted && COLUMN_DROP_TARGETS[status],
      )}
    >
      <h2
        id={columnHeadingId(status)}
        tabIndex={-1}
        className={cn(
          'flex flex-col-reverse gap-1 rounded-box px-4 pt-3.5 pb-3 outline-none',
          COLUMN_TILES[status],
        )}
      >
        <span className="font-semibold">{COLUMN_LABELS[status]}</span>
        <span className="text-4xl font-bold tabular-nums">
          {tickets.length}
          {tickets.length !== total && (
            <span className="text-base font-normal tracking-normal"> sur {total}</span>
          )}
          <span className="sr-only">{total > 1 ? ' tickets' : ' ticket'}</span>
        </span>
      </h2>

      <SortableContext
        id={status}
        items={tickets.map(({ id }) => id)}
        strategy={verticalListSortingStrategy}
        disabled={!draggable}
      >
        {tickets.length > 0 ? (
          <ul className="flex flex-col rounded-box bg-base-100">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                draggable={draggable}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </ul>
        ) : (
          <div className="px-4 pt-2 text-secondary">{emptyState}</div>
        )}
      </SortableContext>
    </section>
  );
}
