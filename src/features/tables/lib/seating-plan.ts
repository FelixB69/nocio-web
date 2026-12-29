import { describeNames } from '@/features/guests/lib/guests';
import type { Guest, GuestGroup, Table } from '@/lib/api/types';

export const COUPLE_SEATS = 2;

export type Seat = 'COUPLE' | 'ATTENDING' | 'PENDING' | 'FREE';

export interface TableWithGuests extends Omit<Table, 'guestIds'> {
  readonly guests: Guest[];
}

export function joinGuests(tables: Table[], groups: GuestGroup[]): TableWithGuests[] {
  const guestsById = new Map(
    groups.flatMap(({ guests }) => guests).map((guest) => [guest.id, guest]),
  );
  return tables.map(({ guestIds, ...table }) => ({
    ...table,
    guests: guestIds.map((id) => guestsById.get(id)).filter((guest) => guest !== undefined),
  }));
}

export const countTakenSeats = ({
  guests,
  isCoupleTable,
}: Pick<TableWithGuests, 'guests' | 'isCoupleTable'>): number =>
  guests.length + (isCoupleTable ? COUPLE_SEATS : 0);

export const countFreeSeats = (table: TableWithGuests): number =>
  Math.max(0, table.seatCount - countTakenSeats(table));

const countPendingGuests = ({ guests }: TableWithGuests): number =>
  guests.filter(({ status }) => status === 'PENDING').length;

export function listSeats(table: TableWithGuests): Seat[] {
  const pending = countPendingGuests(table);
  return [
    ...Array<Seat>(table.isCoupleTable ? COUPLE_SEATS : 0).fill('COUPLE'),
    ...Array<Seat>(table.guests.length - pending).fill('ATTENDING'),
    ...Array<Seat>(pending).fill('PENDING'),
    ...Array<Seat>(countFreeSeats(table)).fill('FREE'),
  ];
}

export function describeTable(table: TableWithGuests): string {
  const pending = countPendingGuests(table);
  const seats = `${table.name}, places prises : ${countTakenSeats(table)} sur ${table.seatCount}`;
  return pending > 0 ? `${seats}, sans réponse : ${pending}` : seats;
}

export function describeFreeSeats(seats: number): string {
  if (seats === 0) return 'Complète';
  return seats === 1 ? '1 place libre' : `${seats} places libres`;
}

export function groupsToSeat(groups: GuestGroup[], tables: Table[]): GuestGroup[] {
  const seated = new Set(tables.flatMap(({ guestIds }) => guestIds));
  return groups
    .map((group) => ({
      ...group,
      guests: group.guests.filter(({ id, status }) => status !== 'DECLINED' && !seated.has(id)),
    }))
    .filter(({ guests }) => guests.length > 0);
}

export const describeDepartures = (tables: Table[], guests: Guest[]): string[] =>
  tables
    .map(({ name, guestIds }) => ({
      name,
      leaving: guests.filter(({ id }) => guestIds.includes(id)),
    }))
    .filter(({ leaving }) => leaving.length > 0)
    .map(
      ({ name, leaving }) =>
        `${describeNames(leaving)} ${leaving.length > 1 ? 'quittent' : 'quitte'} la table « ${name} ».`,
    );
