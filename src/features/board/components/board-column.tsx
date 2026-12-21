'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { ReactNode } from 'react';
import type { Ticket, TicketStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { COLUMN_LABELS, columnHeadingId } from '../lib/columns';
import type { DropData } from '../lib/drag-and-drop';
import { TicketCard } from './ticket-card';

interface BoardColumnProps {
  readonly status: TicketStatus;
  readonly tickets: Ticket[];
  /** Tickets in the column, filter aside. */
  readonly total: number;
  readonly draggable: boolean;
  /** Whether a dragged ticket would land in this column. */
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
        'flex w-[85vw] max-w-sm shrink-0 snap-center flex-col gap-3 rounded-xl bg-muted p-3 transition-shadow lg:w-auto lg:max-w-none',
        highlighted && 'ring-2 ring-ring',
      )}
    >
      <h2
        id={columnHeadingId(status)}
        tabIndex={-1}
        className="flex items-baseline gap-2 px-1 font-semibold outline-none"
      >
        {COLUMN_LABELS[status]}
        <span className="text-sm font-normal text-muted-foreground tabular-nums">
          {tickets.length === total ? total : `${tickets.length} sur ${total}`}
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
          <ul className="flex flex-col gap-2">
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
          <div className="rounded-lg border border-dashed border-input px-4 py-6 text-center text-sm text-muted-foreground">
            {emptyState}
          </div>
        )}
      </SortableContext>
    </section>
  );
}
