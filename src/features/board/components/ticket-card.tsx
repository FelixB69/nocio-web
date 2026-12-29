'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { EllipsisVertical, GripVertical } from 'lucide-react';
import type { ReactNode } from 'react';
import { DropdownMenu, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { CategoryLabel } from '@/features/categories/components/category-label';
import type { Ticket } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { COLUMN_TICKET_HOVERS, ticketButtonId } from '../lib/columns';
import type { DropData } from '../lib/drag-and-drop';
import { isTemporary } from '../lib/pending-operations';
import { DueDateLabel } from './due-date-label';

const CONTROL_CLASS =
  'btn relative z-10 -my-1 btn-square btn-ghost btn-xs text-secondary transition-opacity group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100 pointer-fine:opacity-0';

interface TicketCardProps {
  readonly ticket: Ticket;
  readonly onEdit: (ticket: Ticket) => void;
  readonly onDelete: (ticket: Ticket) => void;
}

export function TicketCard({ ticket, onEdit, onDelete }: TicketCardProps) {
  const saving = isTemporary(ticket.id);
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: ticket.id,
    data: { status: ticket.status, ticket } satisfies DropData,
    disabled: saving,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'touch-manipulation border-b select-none [-webkit-touch-callout:none] last:border-b-0',
        !saving && 'cursor-grab',
        isDragging && 'opacity-40',
      )}
      {...listeners}
    >
      <TicketCardLayout
        ticket={ticket}
        saving={saving}
        className={COLUMN_TICKET_HOVERS[ticket.status]}
        title={
          <button
            id={ticketButtonId(ticket.id)}
            type="button"
            disabled={saving}
            onClick={() => onEdit(ticket)}
            className="cursor-[inherit] text-left outline-none select-none after:absolute after:inset-0 after:rounded-box after:-outline-offset-2 after:outline-primary focus-visible:after:outline-2 enabled:cursor-pointer"
          >
            {ticket.title}
          </button>
        }
        handle={
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            disabled={saving}
            aria-label={`Déplacer « ${ticket.title} »`}
            className={cn(CONTROL_CLASS, 'cursor-grab pointer-coarse:not-focus-visible:sr-only')}
          >
            <GripVertical className="size-4" aria-hidden />
          </button>
        }
        menu={
          <DropdownMenu
            trigger={
              <button
                type="button"
                disabled={saving}
                aria-label={`Actions pour « ${ticket.title} »`}
                className={cn(CONTROL_CLASS, '-mr-1 pointer-coarse:-my-3.5 pointer-coarse:size-12')}
              >
                <EllipsisVertical className="size-4" aria-hidden />
              </button>
            }
          >
            <DropdownMenuItem onSelect={() => onEdit(ticket)}>Modifier</DropdownMenuItem>
            <DropdownMenuItem className="text-error" onSelect={() => onDelete(ticket)}>
              Supprimer
            </DropdownMenuItem>
          </DropdownMenu>
        }
      />
    </li>
  );
}

export function TicketCardOverlay({ ticket }: { ticket: Ticket }) {
  return (
    <TicketCardLayout
      ticket={ticket}
      className="cursor-grabbing border border-primary bg-base-100"
      title={ticket.title}
    />
  );
}

interface TicketCardLayoutProps {
  readonly ticket: Ticket;
  readonly saving?: boolean;
  readonly className?: string;
  readonly title: ReactNode;
  readonly handle?: ReactNode;
  readonly menu?: ReactNode;
}

function TicketCardLayout({
  ticket,
  saving = false,
  className,
  title,
  handle,
  menu,
}: TicketCardLayoutProps) {
  return (
    <article
      aria-busy={saving}
      className={cn(
        'group relative flex items-start gap-1 rounded-box py-4 pr-2 pl-4 transition-colors',
        saving && 'opacity-60',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <h3 className="font-semibold wrap-anywhere">{title}</h3>
        {ticket.dueDate && <DueDateLabel dueDate={ticket.dueDate} status={ticket.status} />}
        {ticket.description && (
          <p className="line-clamp-2 text-sm wrap-anywhere text-secondary">{ticket.description}</p>
        )}
        {ticket.category && <CategoryLabel category={ticket.category} />}
      </div>
      {handle}
      {menu}
    </article>
  );
}
