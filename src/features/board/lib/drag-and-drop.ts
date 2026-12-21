import {
  closestCenter,
  closestCorners,
  KeyboardCode,
  pointerWithin,
  type Active,
  type Announcements,
  type ClientRect,
  type CollisionDetection,
  type DroppableContainer,
  type KeyboardCoordinateGetter,
  type Over,
} from '@dnd-kit/core';
import type { Board, MoveTicketInput, Ticket, TicketStatus } from '@/lib/api/types';
import { findTicket, ticketsOf } from './board-operations';
import { COLUMN_LABELS } from './columns';

const ARROWS: ReadonlySet<string> = new Set([
  KeyboardCode.Up,
  KeyboardCode.Down,
  KeyboardCode.Left,
  KeyboardCode.Right,
]);

/** Attached to every ticket and column taking part in the drag and drop. */
export interface DropData {
  readonly status: TicketStatus;
  /** Absent on a column. */
  readonly ticket?: Ticket;
}

const dropData = (entry: { data: { current?: unknown } }) =>
  entry.data.current as DropData | undefined;

/** The tickets of a column, or the column itself when it is empty. */
function targetsOf(containers: DroppableContainer[], status: TicketStatus): DroppableContainer[] {
  const inColumn = containers.filter((container) => dropData(container)?.status === status);
  const tickets = inColumn.filter((container) => dropData(container)?.ticket);
  return tickets.length > 0 ? tickets : inColumn;
}

/** First the column under the pointer, then the closest ticket in it. */
export const detectCollision: CollisionDetection = (args) => {
  const columns = args.droppableContainers.filter((container) => !dropData(container)?.ticket);
  const [column] = args.pointerCoordinates
    ? pointerWithin({ ...args, droppableContainers: columns })
    : closestCorners({ ...args, droppableContainers: columns });
  const status = columns.find(({ id }) => id === column?.id)?.data.current?.status as
    TicketStatus | undefined;
  if (!status) return [];
  return closestCenter({
    ...args,
    droppableContainers: targetsOf(args.droppableContainers, status),
  });
};

/** Up and down move within the column, left and right to the neighbouring one. */
export const keyboardCoordinates: KeyboardCoordinateGetter = (event, { context }) => {
  const { active, collisionRect, droppableRects, droppableContainers } = context;
  const status = active && dropData(active)?.status;
  if (!status || !collisionRect || !ARROWS.has(event.code)) return undefined;
  event.preventDefault();

  const containers = droppableContainers.getEnabled();
  const forward = event.code === KeyboardCode.Down || event.code === KeyboardCode.Right;
  // Centres rather than tops: the tickets do not all have the same height.
  const centerOf = (rect?: ClientRect) => (rect ? rect.top + rect.height / 2 : 0);
  const measure = (container: DroppableContainer) => {
    const rect = droppableRects.get(container.id);
    return { container, rect, center: centerOf(rect) };
  };
  const current = centerOf(collisionRect);
  const centeredOn = (rect: ClientRect) => ({
    x: rect.left,
    y: centerOf(rect) - collisionRect.height / 2,
  });

  if (event.code === KeyboardCode.Up || event.code === KeyboardCode.Down) {
    const tickets = targetsOf(containers, status)
      .filter((container) => dropData(container)?.ticket)
      .map(measure)
      .sort((left, right) => left.center - right.center);
    const target = forward
      ? tickets.find(({ center }) => center > current + 1)
      : tickets.findLast(({ center }) => center < current - 1);
    return target?.rect && centeredOn(target.rect);
  }

  const columns = containers
    .filter((container) => !dropData(container)?.ticket)
    .map(measure)
    .sort((left, right) => (left.rect?.left ?? 0) - (right.rect?.left ?? 0));
  const index = columns.findIndex(({ container }) => dropData(container)?.status === status);
  const neighbour = columns[index + (forward ? 1 : -1)]?.container;
  const neighbourStatus = neighbour && dropData(neighbour)?.status;
  if (!neighbourStatus) return undefined;

  const [closest] = targetsOf(containers, neighbourStatus)
    .map(measure)
    .sort((left, right) => Math.abs(left.center - current) - Math.abs(right.center - current));
  if (!closest?.rect) return undefined;
  return dropData(closest.container)?.ticket
    ? centeredOn(closest.rect)
    : { x: closest.rect.left, y: closest.rect.top };
};

/** Where the ticket would go if it were dropped now. */
export function dropTarget(board: Board, active: Active, over: Over): MoveTicketInput | undefined {
  const target = dropData(over);
  if (!target) return undefined;

  const id = String(active.id);
  const current = findTicket(board, id);
  const column = ticketsOf(board, target.status);
  if (!target.ticket) {
    const others = column.filter((ticket) => ticket.id !== id);
    return { status: target.status, position: others.length };
  }

  const index = column.findIndex((ticket) => ticket.id === over.id);
  if (index === -1) return undefined;
  if (current?.status === target.status) return { status: target.status, position: index };

  const dragged = active.rect.current.translated;
  const isBelow = dragged !== null && dragged.top > over.rect.top + over.rect.height / 2;
  return { status: target.status, position: isBelow ? index + 1 : index };
}

const titleOf = (active: Active) => `« ${dropData(active)?.ticket?.title ?? 'Ticket'} »`;

/** Read out by screen readers. `board` is the board as it looks during the drag. */
export function createAnnouncements(board: Board): Announcements {
  const placeOf = (active: Active, over: Over) => {
    const target = dropTarget(board, active, over);
    if (!target) return undefined;
    const others = ticketsOf(board, target.status).filter(({ id }) => id !== active.id);
    const total = others.length + 1;
    const rank = Math.min(target.position, others.length) + 1;
    return `colonne ${COLUMN_LABELS[target.status]}, position ${rank} sur ${total}`;
  };

  return {
    onDragStart: ({ active }) => `${titleOf(active)} est saisi.`,
    onDragOver: ({ active, over }) => {
      const place = over && placeOf(active, over);
      return place ? `${titleOf(active)} : ${place}.` : `${titleOf(active)} est hors des colonnes.`;
    },
    onDragEnd: ({ active, over }) => {
      const place = over && placeOf(active, over);
      return place ? `${titleOf(active)} est déposé : ${place}.` : `${titleOf(active)} est reposé.`;
    },
    onDragCancel: ({ active }) => `Déplacement annulé. ${titleOf(active)} reprend sa place.`,
  };
}

export const DRAG_INSTRUCTIONS =
  'Pour déplacer ce ticket, appuyez sur Espace ou Entrée, utilisez les flèches, puis appuyez de nouveau pour le déposer. Échap annule.';
