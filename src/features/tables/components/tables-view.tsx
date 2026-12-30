'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LoadError, StaleNotice } from '@/components/load-error';
import { countGuests, guestsLabel } from '@/features/guests/lib/guests';
import { focusIfLost } from '@/lib/focus-if-lost';
import { cn } from '@/lib/utils';
import { useSeatingPlan } from '../hooks/use-seating-plan';
import { useTableActions } from '../hooks/use-table-actions';
import {
  focusNextGuestIfLost,
  PANEL_HEADING_ID,
  tableButtonId,
  TABLES_HEADING_ID,
} from '../lib/focus';
import {
  countFreeSeats,
  describeTable,
  listSeats,
  type TableWithGuests,
} from '../lib/seating-plan';
import { findTableChanges } from '../lib/table-changes';
import type { TableFormValues } from '../schemas/table-form.schema';
import { SeatIcon } from './seat-icon';
import { SeatGuestsDialog } from './seat-guests-dialog';
import { TableDialog } from './table-dialog';
import { TablePanel } from './table-panel';
import { TableSymbol } from './table-symbol';
import { TableGrid, TablesLayout, TablesSkeleton } from './tables-layout';

const USUAL_SEAT_COUNT = 8;

interface Editor {
  readonly open: boolean;
  readonly table?: TableWithGuests;
}

export function TablesView() {
  const { plan, isError, isFetching, refetch } = useSeatingPlan();
  const actions = useTableActions();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editor, setEditor] = useState<Editor>({ open: false });
  const [seating, setSeating] = useState(false);
  const retry = { retrying: isFetching, onRetry: () => void refetch() };

  if (!plan) {
    if (!isError) return <TablesSkeleton />;
    return (
      <TablesLayout>
        <LoadError title="Le plan de table n'a pas pu être chargé" {...retry}>
          Nocio ne répond pas. Vos tables ne sont pas perdues : réessayez dans un instant.
        </LoadError>
      </TablesLayout>
    );
  }

  const { tables, groupsToSeat, hasGuests } = plan;
  const selected = tables.find(({ id }) => id === selectedId) ?? tables[0];
  const toSeat = countGuests(groupsToSeat);
  const add = () => setEditor({ open: true });

  const save = async (values: TableFormValues) => {
    if (editor.table) {
      const changes = findTableChanges(editor.table, values);
      if (changes) await actions.update({ id: editor.table.id, changes });
      return;
    }
    const { id } = await actions.create(values);
    setSelectedId(id);
    setTimeout(() =>
      document.getElementById(tableButtonId(id))?.scrollIntoView({ block: 'nearest' }),
    );
  };

  const remove = (table: TableWithGuests) => {
    actions.remove(table);
    focusIfLost(PANEL_HEADING_ID, TABLES_HEADING_ID);
  };

  return (
    <>
      <TablesLayout
        summary={hasGuests ? describeGuestsToSeat(toSeat) : undefined}
        onAdd={add}
        panel={
          selected && (
            <TablePanel
              table={selected}
              otherTables={tables.filter(({ id }) => id !== selected.id)}
              action={
                <SeatAction
                  table={selected}
                  toSeat={toSeat}
                  hasGuests={hasGuests}
                  onSeat={() => setSeating(true)}
                />
              }
              onEdit={() => setEditor({ open: true, table: selected })}
              onMoveGuest={({ id }, target) =>
                void actions.moveGuest({ tableId: target.id, guestId: id }, () =>
                  focusNextGuestIfLost(selected.guests, id),
                )
              }
              onRemoveGuest={({ id }) =>
                actions.removeGuest(
                  { tableId: selected.id, guestId: id },
                  { onSuccess: () => focusNextGuestIfLost(selected.guests, id) },
                )
              }
            />
          )
        }
      >
        {isError && (
          <StaleNotice {...retry}>
            Nocio ne répond pas : ce plan n&apos;est peut-être plus à jour.
          </StaleNotice>
        )}
        {tables.length === 0 ? (
          <div className="flex flex-col items-start gap-3">
            <p>Aucune table pour l&apos;instant. On commence par la vôtre ?</p>
            <button type="button" className="btn btn-primary" onClick={add}>
              Ajouter une table
            </button>
          </div>
        ) : (
          <>
            <SeatLegend />
            <TableGrid>
              {tables.map((table) => (
                <li
                  key={table.id}
                  className={cn(
                    'flex w-full max-w-44',
                    table.isCoupleTable && 'max-sm:col-span-full',
                  )}
                >
                  <TableButton
                    table={table}
                    isSelected={table.id === selected?.id}
                    onSelect={() => setSelectedId(table.id)}
                  />
                </li>
              ))}
            </TableGrid>
          </>
        )}
      </TablesLayout>

      <TableDialog
        {...editor}
        usualSeatCount={tables.at(-1)?.seatCount ?? USUAL_SEAT_COUNT}
        otherCoupleTable={tables.find(
          ({ id, isCoupleTable }) => isCoupleTable && id !== editor.table?.id,
        )}
        onClose={() => setEditor((current) => ({ ...current, open: false }))}
        onSubmit={save}
        onDelete={remove}
      />
      {selected && (
        <SeatGuestsDialog
          open={seating}
          table={selected}
          groups={groupsToSeat}
          onClose={() => setSeating(false)}
          onSeat={(guestIds) => actions.seat({ tableId: selected.id, guestIds })}
        />
      )}
    </>
  );
}

const describeGuestsToSeat = (people: number): string =>
  people === 0 ? 'Tout le monde a une place.' : `${people} ${guestsLabel(people)} à placer`;

function SeatLegend() {
  return (
    <ul aria-label="Légende" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      <li className="flex items-center gap-1.5">
        <SeatIcon seat="ATTENDING" />
        Vient
      </li>
      <li className="flex items-center gap-1.5">
        <SeatIcon seat="PENDING" />
        Sans réponse
      </li>
      <li className="flex items-center gap-1.5">
        <SeatIcon seat="FREE" />
        Libre
      </li>
    </ul>
  );
}

interface TableButtonProps {
  readonly table: TableWithGuests;
  readonly isSelected: boolean;
  readonly onSelect: () => void;
}

function TableButton({ table, isSelected, onSelect }: TableButtonProps) {
  return (
    <button
      id={tableButtonId(table.id)}
      type="button"
      aria-pressed={isSelected}
      aria-label={describeTable(table)}
      onClick={onSelect}
      className="flex aspect-square w-full cursor-pointer rounded-full p-2.5 transition-colors hover:bg-base-100/50 aria-pressed:bg-base-100 max-lg:scroll-mb-[55dvh]"
    >
      <TableSymbol name={table.name} seats={listSeats(table)} />
    </button>
  );
}

interface SeatActionProps {
  readonly table: TableWithGuests;
  readonly toSeat: number;
  readonly hasGuests: boolean;
  readonly onSeat: () => void;
}

function SeatAction({ table, toSeat, hasGuests, onSeat }: SeatActionProps) {
  if (countFreeSeats(table) === 0) return null;
  if (!hasGuests) {
    return (
      <Link href="/invites" className="btn btn-primary">
        Faire la liste des invités
      </Link>
    );
  }
  if (toSeat === 0) return null;
  return (
    <button type="button" className="btn btn-primary" onClick={onSeat}>
      Placer des invités
    </button>
  );
}
