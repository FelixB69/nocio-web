'use client';

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { useId, useState, type ReactNode } from 'react';
import type { Board, MoveTicketInput, Ticket, TicketStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { filterTickets, findTicket, moveTicket, ticketsOf } from '../lib/board-operations';
import {
  createAnnouncements,
  detectCollision,
  DRAG_INSTRUCTIONS,
  dropTarget,
  keyboardCoordinates,
} from '../lib/drag-and-drop';
import { BoardColumn } from './board-column';
import { TicketCardOverlay } from './ticket-card';

interface BoardColumnsProps {
  readonly board: Board;
  readonly isShown: (ticket: Ticket) => boolean;
  readonly emptyStates: Record<TicketStatus, ReactNode>;
  readonly onMove: (id: string, target: MoveTicketInput) => void;
  readonly onEdit: (ticket: Ticket) => void;
  readonly onDelete: (ticket: Ticket) => void;
}

interface Drag {
  readonly id: string;
  readonly board: Board;
  readonly droppedOn?: Board;
}

export function BoardColumns({
  board,
  isShown,
  emptyStates,
  onMove,
  onEdit,
  onDelete,
}: BoardColumnsProps) {
  const [drag, setDrag] = useState<Drag | null>(null);
  if (drag?.droppedOn && drag.droppedOn !== board) setDrag(null);
  const shown = drag?.board ?? board;
  const visible = filterTickets(shown, (ticket) => ticket.id === drag?.id || isShown(ticket));
  const activeTicket = drag && !drag.droppedOn ? findTicket(drag.board, drag.id) : undefined;

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinates }),
  );

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!drag || !over) return;
    const target = dropTarget(drag.board, active, over);
    if (!target || target.status === findTicket(drag.board, drag.id)?.status) return;
    setDrag({ ...drag, board: moveTicket(drag.board, drag.id, target) });
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const target = drag && over && dropTarget(drag.board, active, over);
    const origin = drag && findTicket(board, drag.id);
    if (!target || !origin) return setDrag(null);

    const dropped = moveTicket(board, drag.id, target);
    const place = findTicket(dropped, drag.id);
    if (place?.status === origin.status && place.position === origin.position) return setDrag(null);
    setDrag({ id: drag.id, board: dropped, droppedOn: board });
    onMove(drag.id, target);
  };

  return (
    <DndContext
      id={useId()}
      sensors={sensors}
      collisionDetection={detectCollision}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      accessibility={{
        announcements: createAnnouncements(visible),
        screenReaderInstructions: { draggable: DRAG_INSTRUCTIONS },
      }}
      onDragStart={({ active }) => setDrag({ id: String(active.id), board })}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDrag(null)}
    >
      <div
        className={cn(
          'relative flex gap-2 overflow-x-auto px-4 pb-8 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible',
          !activeTicket && 'snap-x snap-mandatory scroll-px-4',
        )}
      >
        {visible.columns.map(({ status, tickets }) => (
          <BoardColumn
            key={status}
            status={status}
            tickets={tickets}
            total={ticketsOf(shown, status).length}
            highlighted={activeTicket?.status === status}
            emptyState={emptyStates[status]}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
      <DragOverlay>{activeTicket && <TicketCardOverlay ticket={activeTicket} />}</DragOverlay>
    </DndContext>
  );
}
