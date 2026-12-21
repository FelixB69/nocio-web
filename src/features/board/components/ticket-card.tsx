'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { EllipsisVertical, GripVertical, Pencil, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CategoryBadge } from '@/features/categories/components/category-badge';
import type { Ticket } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { ticketButtonId } from '../lib/columns';
import type { DropData } from '../lib/drag-and-drop';
import { isTemporary } from '../lib/pending-operations';

interface TicketCardProps {
  readonly ticket: Ticket;
  readonly draggable: boolean;
  readonly onEdit: (ticket: Ticket) => void;
  readonly onDelete: (ticket: Ticket) => void;
}

export function TicketCard({ ticket, draggable, onEdit, onDelete }: TicketCardProps) {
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
    disabled: !draggable || saving,
  });

  return (
    // The pointer can grab the whole card; the keyboard uses the handle.
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'touch-manipulation select-none [-webkit-touch-callout:none]',
        draggable && !saving && 'cursor-grab',
        isDragging && 'opacity-40',
      )}
      {...listeners}
    >
      <TicketCardLayout
        ticket={ticket}
        saving={saving}
        title={
          <button
            id={ticketButtonId(ticket.id)}
            type="button"
            disabled={saving}
            onClick={() => onEdit(ticket)}
            className="cursor-[inherit] text-left outline-none select-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring enabled:cursor-pointer"
          >
            {ticket.title}
          </button>
        }
        handle={
          draggable && (
            <button
              ref={setActivatorNodeRef}
              type="button"
              {...attributes}
              disabled={saving}
              aria-label={`Déplacer « ${ticket.title} »`}
              className="relative z-10 -ml-1.5 flex h-6 w-6 shrink-0 cursor-grab touch-manipulation items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <GripVertical className="size-4" aria-hidden />
            </button>
          )
        }
        menu={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                disabled={saving}
                aria-label={`Actions pour « ${ticket.title} »`}
                className="relative z-10 -mr-1 text-muted-foreground pointer-coarse:-my-1.5 pointer-coarse:size-9"
              >
                <EllipsisVertical aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => onEdit(ticket)}>
                <Pencil aria-hidden />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => onDelete(ticket)}>
                <Trash2 aria-hidden />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
    </li>
  );
}

/** The copy that follows the pointer. */
export function TicketCardOverlay({ ticket }: { ticket: Ticket }) {
  return (
    <TicketCardLayout
      ticket={ticket}
      className="cursor-grabbing shadow-lg ring-2 ring-ring"
      title={ticket.title}
      handle={
        <span className="-ml-1.5 flex h-6 w-6 shrink-0 items-center justify-center text-muted-foreground">
          <GripVertical className="size-4" aria-hidden />
        </span>
      }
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
        'relative flex items-start gap-1 rounded-lg border bg-card p-3 transition-colors hover:border-input',
        saving && 'border-dashed',
        className,
      )}
    >
      {handle}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <h3 className="text-[0.9375rem] leading-6 font-medium wrap-anywhere">{title}</h3>
        {ticket.description && (
          <p className="line-clamp-2 text-sm wrap-anywhere text-muted-foreground">
            {ticket.description}
          </p>
        )}
        {ticket.category && <CategoryBadge category={ticket.category} />}
      </div>
      {menu}
    </article>
  );
}
