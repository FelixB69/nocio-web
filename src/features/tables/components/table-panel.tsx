'use client';

import { Pencil } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useWedding } from '@/features/wedding/hooks/use-wedding';
import type { Guest } from '@/lib/api/types';
import { PANEL_HEADING_ID, seatedGuestId } from '../lib/focus';
import { countFreeSeats, describeFreeSeats, type TableWithGuests } from '../lib/seating-plan';
import { SeatIcon } from './seat-icon';

interface TablePanelProps {
  readonly table: TableWithGuests;
  readonly otherTables: TableWithGuests[];
  readonly action: ReactNode;
  readonly onEdit: () => void;
  readonly onMoveGuest: (guest: Guest, target: TableWithGuests) => void;
  readonly onRemoveGuest: (guest: Guest) => void;
}

export function TablePanel({
  table,
  otherTables,
  action,
  onEdit,
  onMoveGuest,
  onRemoveGuest,
}: TablePanelProps) {
  return (
    <section
      aria-labelledby={PANEL_HEADING_ID}
      className="rounded-t-panel bg-base-100 max-lg:sticky max-lg:bottom-(--navigation-height) max-lg:z-10 lg:w-104 lg:rounded-none"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-6 pt-5 pb-4 lg:sticky lg:top-0 lg:px-8 lg:py-8">
        <header className="flex items-center gap-2">
          <h2
            id={PANEL_HEADING_ID}
            tabIndex={-1}
            className="min-w-0 text-2xl font-bold wrap-anywhere outline-none"
          >
            {table.name}
          </h2>
          <button
            type="button"
            className="btn btn-square btn-ghost"
            aria-label={`Modifier la table « ${table.name} »`}
            onClick={onEdit}
          >
            <Pencil className="size-4" aria-hidden />
          </button>
          <p className="ml-auto shrink-0 text-sm">{describeFreeSeats(countFreeSeats(table))}</p>
        </header>
        <ul
          aria-label="Personnes à cette table"
          className="-mx-2 grid grid-cols-2 gap-x-2 overflow-y-auto empty:hidden max-lg:max-h-[30dvh]"
        >
          {table.isCoupleTable && <CoupleSeats />}
          {table.guests.map((guest) => (
            <li key={guest.id} className="min-w-0">
              <SeatedGuest
                guest={guest}
                otherTables={otherTables}
                onMove={(target) => onMoveGuest(guest, target)}
                onRemove={() => onRemoveGuest(guest)}
              />
            </li>
          ))}
        </ul>
        {action}
      </div>
    </section>
  );
}

function CoupleSeats() {
  const { data: wedding } = useWedding();
  const names = wedding?.memberNames ?? [];

  if (names.length !== 2) {
    return (
      <li className="col-span-full flex min-h-12 items-center gap-2.5 px-2">
        <SeatIcon seat="COUPLE" />
        Les mariés
      </li>
    );
  }
  return names.map((name, index) => (
    <li key={index} className="flex min-h-12 min-w-0 items-center gap-2.5 px-2">
      <SeatIcon seat="COUPLE" />
      <span className="min-w-0 font-names leading-[1.8] wrap-anywhere">{name}</span>
    </li>
  ));
}

interface SeatedGuestProps {
  readonly guest: Guest;
  readonly otherTables: TableWithGuests[];
  readonly onMove: (target: TableWithGuests) => void;
  readonly onRemove: () => void;
}

function SeatedGuest({ guest, otherTables, onMove, onRemove }: SeatedGuestProps) {
  const targets = otherTables.filter((table) => countFreeSeats(table) > 0);

  return (
    <DropdownMenu
      trigger={
        <button
          id={seatedGuestId(guest.id)}
          type="button"
          className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-box px-2 text-left transition-colors hover:bg-neutral/60 aria-expanded:bg-neutral/60"
        >
          <SeatIcon seat={guest.status === 'PENDING' ? 'PENDING' : 'ATTENDING'} />
          <span className="flex min-w-0 flex-col">
            <span className="font-names leading-[1.8] wrap-anywhere">{guest.name}</span>
            {guest.status === 'PENDING' && (
              <span className="pb-1 text-sm text-secondary">Sans réponse</span>
            )}
            <span className="sr-only">Changer de place</span>
          </span>
        </button>
      }
    >
      <DropdownMenuLabel>
        {targets.length > 0 ? 'Changer de table' : 'Aucune autre place libre'}
      </DropdownMenuLabel>
      {targets.map((table) => (
        <DropdownMenuItem key={table.id} onSelect={() => onMove(table)}>
          {table.name}
          <span className="justify-self-end text-sm text-secondary">
            {describeFreeSeats(countFreeSeats(table))}
          </span>
        </DropdownMenuItem>
      ))}
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={onRemove}>Retirer de la table</DropdownMenuItem>
    </DropdownMenu>
  );
}
