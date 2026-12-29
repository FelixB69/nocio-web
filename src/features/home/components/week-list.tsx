import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { GuestsIcon } from '@/components/navigation-icons';
import { DueDateLabel } from '@/features/board/components/due-date-label';
import { isTemporary } from '@/features/board/lib/pending-operations';
import {
  countByStatus,
  countGuests,
  describePendingGuests,
  guestsLabel,
} from '@/features/guests/lib/guests';
import type { GuestGroup, Ticket } from '@/lib/api/types';
import { weekTicketId } from '../lib/focus';

const ROW_CLASS = 'relative flex min-h-16 items-center gap-3.5 py-2.5';

interface WeekListProps {
  readonly tickets: Ticket[];
  readonly guestGroups: GuestGroup[];
  readonly usesDueDates: boolean;
  readonly onComplete: (ticket: Ticket) => void;
}

export function WeekList({ tickets, guestGroups, usesDueDates, onComplete }: WeekListProps) {
  const pendingGuests = countByStatus(guestGroups).PENDING;
  const isUpToDate = usesDueDates && tickets.length === 0 && pendingGuests === 0;

  return (
    <>
      {isUpToDate && <p className="py-3 text-secondary">Plus rien cette semaine. Allez dîner.</p>}
      {!usesDueDates && (
        <div className="flex flex-col items-start gap-3 py-3 text-secondary">
          <p>Donnez une échéance à vos tickets : ils arriveront ici au bon moment.</p>
          <Link href="/tableau" className="btn btn-neutral">
            Ouvrir le tableau
          </Link>
        </div>
      )}
      <ul className="flex flex-col">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="border-b last:border-b-0">
            <WeekTicketRow ticket={ticket} onComplete={onComplete} />
          </li>
        ))}
        {pendingGuests > 0 && (
          <li>
            <PendingGuestsRow pending={pendingGuests} total={countGuests(guestGroups)} />
          </li>
        )}
      </ul>
    </>
  );
}

function WeekTicketRow({
  ticket,
  onComplete,
}: Pick<WeekListProps, 'onComplete'> & { readonly ticket: Ticket }) {
  const id = weekTicketId(ticket.id);

  return (
    <div className={ROW_CLASS}>
      <input
        id={id}
        type="checkbox"
        checked={false}
        disabled={isTemporary(ticket.id)}
        onChange={() => onComplete(ticket)}
        className="checkbox size-6 rounded-md checkbox-primary"
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <label
          htmlFor={id}
          className="cursor-pointer font-semibold wrap-anywhere after:absolute after:inset-0"
        >
          {ticket.title}
        </label>
        {ticket.dueDate && <DueDateLabel dueDate={ticket.dueDate} status={ticket.status} />}
      </div>
    </div>
  );
}

function PendingGuestsRow({
  pending,
  total,
}: {
  readonly pending: number;
  readonly total: number;
}) {
  return (
    <Link href="/invites" className={ROW_CLASS}>
      <GuestsIcon className="size-6 shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-semibold">{describePendingGuests(pending)}</span>
        <span className="text-sm text-secondary">
          Sur {total} {guestsLabel(total)}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0" aria-hidden />
    </Link>
  );
}
