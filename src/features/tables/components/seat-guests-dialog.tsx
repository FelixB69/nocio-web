'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { describeSize, guestsLabel } from '@/features/guests/lib/guests';
import { UNKNOWN_ERROR } from '@/lib/api/error-messages';
import { ApiError } from '@/lib/api/unwrap';
import type { Guest, GuestGroup } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { countFreeSeats, describeFreeSeats, type TableWithGuests } from '../lib/seating-plan';

interface SeatGuestsDialogProps {
  readonly open: boolean;
  readonly table: TableWithGuests;
  readonly groups: GuestGroup[];
  readonly onClose: () => void;
  readonly onSeat: (guestIds: string[]) => Promise<void>;
}

export function SeatGuestsDialog({ open, onClose, ...form }: SeatGuestsDialogProps) {
  const { table } = form;

  return (
    <Dialog
      open={open}
      title="Placer des invités"
      description={`Table « ${table.name} » : ${describeFreeSeats(countFreeSeats(table)).toLowerCase()}.`}
      onClose={onClose}
    >
      <SeatGuestsForm onClose={onClose} {...form} />
    </Dialog>
  );
}

function SeatGuestsForm({ table, groups, onClose, onSeat }: Omit<SeatGuestsDialogProps, 'open'>) {
  const [chosenIds, setChosenIds] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const chosen = groups.flatMap(({ guests }) => guests).filter(({ id }) => chosenIds.has(id));
  const missingSeats = chosen.length - countFreeSeats(table);

  const toggle = (guests: Guest[], isChosen: boolean) => {
    const next = new Set(chosenIds);
    guests.forEach(({ id }) => (isChosen ? next.add(id) : next.delete(id)));
    setChosenIds(next);
    setError(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSending(true);
    try {
      await onSeat(chosen.map(({ id }) => id));
      onClose();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : UNKNOWN_ERROR);
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-col gap-4">
      <ul
        aria-label="Invités à placer"
        className="-mx-6 -mt-2 flex min-h-0 flex-col overflow-y-auto border-y px-6 sm:-mx-8 sm:px-8"
      >
        {groups.map((group) => (
          <li key={group.id} className="border-b py-1 last:border-b-0">
            <GroupChoice group={group} chosenIds={chosenIds} onToggle={toggle} />
          </li>
        ))}
      </ul>
      <p role="status" className="text-sm text-error empty:hidden">
        {error ?? (missingSeats > 0 && describeMissingSeats(missingSeats))}
      </p>
      <footer className="modal-action mt-0 flex-wrap max-sm:gap-1">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Annuler
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={chosen.length === 0 || missingSeats > 0 || isSending}
        >
          {chosen.length === 0
            ? 'Choisissez des invités'
            : `Placer ${chosen.length} ${guestsLabel(chosen.length)}`}
        </button>
      </footer>
    </form>
  );
}

const describeMissingSeats = (seats: number): string =>
  seats === 1 ? 'Il manque 1 place à cette table.' : `Il manque ${seats} places à cette table.`;

interface GroupChoiceProps {
  readonly group: GuestGroup;
  readonly chosenIds: ReadonlySet<string>;
  readonly onToggle: (guests: Guest[], isChosen: boolean) => void;
}

function GroupChoice({ group: { name, guests }, chosenIds, onToggle }: GroupChoiceProps) {
  const chosenCount = guests.filter(({ id }) => chosenIds.has(id)).length;
  const isAlone = guests.length === 1;

  return (
    <>
      {!isAlone && (
        <Choice
          checked={chosenCount === guests.length}
          indeterminate={chosenCount > 0 && chosenCount < guests.length}
          label={name}
          detail={describeSize(guests.length)}
          onChange={(isChosen) => onToggle(guests, isChosen)}
        />
      )}
      <ul className={cn(!isAlone && 'pl-9.5')}>
        {guests.map((guest) => (
          <li key={guest.id}>
            <Choice
              checked={chosenIds.has(guest.id)}
              label={<span className="font-names leading-[1.8] font-normal">{guest.name}</span>}
              detail={describeGuest(guest, isAlone && name !== guest.name ? name : null)}
              onChange={(isChosen) => onToggle([guest], isChosen)}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

const describeGuest = ({ status }: Guest, groupName: string | null): string =>
  [groupName, status === 'PENDING' ? 'Sans réponse' : null].filter(Boolean).join(', ');

interface ChoiceProps {
  readonly checked: boolean;
  readonly indeterminate?: boolean;
  readonly label: ReactNode;
  readonly detail: string;
  readonly onChange: (checked: boolean) => void;
}

function Choice({ checked, indeterminate = false, label, detail, onChange }: ChoiceProps) {
  const id = useId();

  return (
    <div className="relative flex min-h-12 items-center gap-3.5">
      <input
        id={id}
        ref={(input) => {
          if (input) input.indeterminate = indeterminate;
        }}
        type="checkbox"
        checked={checked}
        aria-describedby={detail ? `${id}-detail` : undefined}
        onChange={(event) => onChange(event.target.checked)}
        className="checkbox size-6 rounded-md checkbox-primary"
      />
      <label
        htmlFor={id}
        className="min-w-0 cursor-pointer font-semibold wrap-anywhere after:absolute after:inset-0"
      >
        {label}
      </label>
      {detail && (
        <span id={`${id}-detail`} className="ml-auto shrink-0 text-sm text-secondary">
          {detail}
        </span>
      )}
    </div>
  );
}
