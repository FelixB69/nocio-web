import { describe, expect, it } from 'vitest';
import type { GuestGroup, GuestStatus, Table } from '@/lib/api/types';
import {
  countFreeSeats,
  countTakenSeats,
  describeDepartures,
  describeFreeSeats,
  describeTable,
  groupsToSeat,
  joinGuests,
  listSeats,
} from '../seating-plan';

const aGroup = (id: string, guests: Record<string, GuestStatus>): GuestGroup => ({
  id,
  name: id,
  guests: Object.entries(guests).map(([name, status]) => ({ id: name, name, status })),
});

const aTable = (id: string, table: Partial<Table> = {}): Table => ({
  id,
  name: id,
  seatCount: 8,
  isCoupleTable: false,
  guestIds: [],
  ...table,
});

const cousins = aGroup('cousins', { Inès: 'ATTENDING', Paul: 'DECLINED', Agathe: 'PENDING' });
const granny = aGroup('granny', { Jo: 'ATTENDING' });

describe('joinGuests', () => {
  it('should give the guests in the order of their seats, given guests of several groups', () => {
    const tables = joinGuests(
      [aTable('lilac', { guestIds: ['Jo', 'Agathe'] }), aTable('roses')],
      [cousins, granny],
    );

    expect(tables.map(({ id, guests }) => [id, guests.map(({ name }) => name)])).toEqual([
      ['lilac', ['Jo', 'Agathe']],
      ['roses', []],
    ]);
  });

  it('should leave out a guest who is not on the list anymore, given a seat not freed yet', () => {
    const [lilac] = joinGuests([aTable('lilac', { guestIds: ['Jo', 'Gone'] })], [granny]);

    expect(lilac!.guests.map(({ name }) => name)).toEqual(['Jo']);
  });
});

describe('countFreeSeats', () => {
  it.each([
    ['guests only', { guestIds: ['Jo', 'Inès'] }, 2, 6],
    ['the couple and a guest', { guestIds: ['Jo'], isCoupleTable: true }, 3, 5],
    ['a full table', { guestIds: ['Jo', 'Inès'], seatCount: 2 }, 2, 0],
  ])('should count the seats, given %s', (_, table, taken, free) => {
    const [joined] = joinGuests([aTable('lilac', table)], [cousins, granny]);

    expect(countTakenSeats(joined!)).toBe(taken);
    expect(countFreeSeats(joined!)).toBe(free);
  });
});

describe('listSeats', () => {
  it('should group the seats by answer, given guests seated in another order', () => {
    const [lilac] = joinGuests(
      [aTable('lilac', { seatCount: 6, isCoupleTable: true, guestIds: ['Agathe', 'Jo', 'Inès'] })],
      [cousins, granny],
    );

    const seats = listSeats(lilac!);

    expect(seats).toEqual(['COUPLE', 'COUPLE', 'ATTENDING', 'ATTENDING', 'PENDING', 'FREE']);
  });

  it('should give only free seats, given an empty table', () => {
    const [lilac] = joinGuests([aTable('lilac', { seatCount: 2 })], []);

    const seats = listSeats(lilac!);

    expect(seats).toEqual(['FREE', 'FREE']);
  });
});

describe('describeTable', () => {
  it.each([
    ['everyone coming', ['Jo', 'Inès'], 'lilac, places prises : 2 sur 8'],
    [
      'a guest without an answer',
      ['Jo', 'Agathe'],
      'lilac, places prises : 2 sur 8, sans réponse : 1',
    ],
  ])('should tell the seats of the table, given %s', (_, guestIds, text) => {
    const [lilac] = joinGuests([aTable('lilac', { guestIds })], [cousins, granny]);

    const description = describeTable(lilac!);

    expect(description).toBe(text);
  });
});

describe('describeFreeSeats', () => {
  it.each([
    [0, 'Complète'],
    [1, '1 place libre'],
    [2, '2 places libres'],
  ])('should agree with the number, given %i', (seats, text) => {
    expect(describeFreeSeats(seats)).toBe(text);
  });
});

describe('groupsToSeat', () => {
  it('should keep those who may come, given nobody seated', () => {
    const groups = groupsToSeat([cousins, granny], []);

    expect(groups.map(({ guests }) => guests.map(({ name }) => name))).toEqual([
      ['Inès', 'Agathe'],
      ['Jo'],
    ]);
  });

  it('should leave out a group without anyone to seat, given a guest already seated', () => {
    const groups = groupsToSeat([cousins, granny], [aTable('lilac', { guestIds: ['Jo', 'Inès'] })]);

    expect(groups.map(({ id, guests }) => [id, guests.map(({ name }) => name)])).toEqual([
      ['cousins', ['Agathe']],
    ]);
  });
});

describe('describeDepartures', () => {
  const tables = [
    aTable('Lilas', { guestIds: ['Jo', 'Inès', 'Paul'] }),
    aTable('Roses', { guestIds: ['Agathe'] }),
  ];
  const guestsNamed = (...names: string[]) =>
    names.map((name) => ({ id: name, name, status: 'ATTENDING' as const }));

  it.each([
    ['one seated guest', ['Jo'], ['Jo quitte la table « Lilas ».']],
    ['two guests of a table', ['Inès', 'Paul'], ['Inès et Paul quittent la table « Lilas ».']],
    [
      'guests of two tables',
      ['Jo', 'Agathe'],
      ['Jo quitte la table « Lilas ».', 'Agathe quitte la table « Roses ».'],
    ],
    ['a guest without a seat', ['Lucien'], []],
  ])('should tell who leaves which table, given %s', (_, names, sentences) => {
    expect(describeDepartures(tables, guestsNamed(...names))).toEqual(sentences);
  });
});
