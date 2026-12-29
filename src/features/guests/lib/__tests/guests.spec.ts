import { describe, expect, it } from 'vitest';
import type { GuestGroup, GuestStatus } from '@/lib/api/types';
import {
  applyAnswers,
  countByStatus,
  countGuests,
  describePendingGuests,
  describeNames,
  describeSize,
  filterByStatus,
  guestsLabel,
  sharedStatus,
  toFormValues,
  toGroupChanges,
} from '../guests';

const aGroup = (id: string, guests: Record<string, GuestStatus>): GuestGroup => ({
  id,
  name: `Groupe ${id}`,
  guests: Object.entries(guests).map(([name, status]) => ({ id: `${id}-${name}`, name, status })),
});

const granny = aGroup('granny', { 'Mamie Jo': 'ATTENDING' });
const couple = aGroup('couple', { Samir: 'PENDING', Chloé: 'PENDING' });
const family = aGroup('family', { Inès: 'ATTENDING', Paul: 'DECLINED', Agathe: 'ATTENDING' });
const groups = [granny, couple, family];

describe('countByStatus', () => {
  it('should count people and not groups, given several groups', () => {
    expect(countByStatus(groups)).toEqual({ ATTENDING: 3, PENDING: 2, DECLINED: 1 });
  });
});

describe('countGuests', () => {
  it('should count people whatever their answer, given several groups', () => {
    expect(countGuests(groups)).toBe(6);
  });

  it('should count nobody, given an empty list', () => {
    expect(countGuests([])).toBe(0);
  });
});

describe('describePendingGuests', () => {
  it.each([
    [1, "1 invité n'a pas répondu"],
    [29, "29 invités n'ont pas répondu"],
  ])('should agree with the number, given %i', (people, text) => {
    expect(describePendingGuests(people)).toBe(text);
  });
});

describe('guestsLabel', () => {
  it.each([
    [0, 'invité'],
    [1, 'invité'],
    [2, 'invités'],
  ])('should agree with the number, given %i people', (people, label) => {
    expect(guestsLabel(people)).toBe(label);
  });
});

describe('filterByStatus', () => {
  it('should keep every group with at least one match, given a status', () => {
    expect(filterByStatus(groups, 'ATTENDING')).toEqual([granny, family]);
    expect(filterByStatus(groups, 'DECLINED')).toEqual([family]);
  });

  it('should return the list as is, given no status', () => {
    expect(filterByStatus(groups, null)).toBe(groups);
  });
});

describe('sharedStatus', () => {
  it('should give the common answer, given the same one for everybody', () => {
    expect(sharedStatus(couple)).toBe('PENDING');
  });

  it('should give nothing, given different answers', () => {
    expect(sharedStatus(family)).toBeNull();
  });
});

describe('applyAnswers', () => {
  it('should change the guests mentioned only, given one answer', () => {
    const answered = applyAnswers(groups, {
      groupId: 'couple',
      answers: [{ guestId: 'couple-Chloé', status: 'ATTENDING' }],
    });

    expect(answered[1]!.guests.map(({ status }) => status)).toEqual(['PENDING', 'ATTENDING']);
    expect(answered[0]).toBe(granny);
    expect(answered[2]).toBe(family);
  });

  it('should give the same result, given an answer applied twice', () => {
    const answer = {
      groupId: 'granny',
      answers: [{ guestId: 'granny-Mamie Jo', status: 'DECLINED' as const }],
    };

    const once = applyAnswers(groups, answer);

    expect(applyAnswers(once, answer)).toEqual(once);
  });
});

describe('describeNames', () => {
  it.each([
    [granny, 'Mamie Jo'],
    [couple, 'Samir et Chloé'],
    [family, 'Inès, Paul et Agathe'],
  ])('should read like a sentence, given one or several guests', (group, names) => {
    expect(describeNames(group.guests)).toBe(names);
  });
});

describe('describeSize', () => {
  it.each([
    [2, 'Deux personnes'],
    [10, 'Dix personnes'],
    [11, '11 personnes'],
  ])('should spell small numbers, given %i guests', (size, text) => {
    expect(describeSize(size)).toBe(text);
  });
});

describe('toGroupChanges', () => {
  it('should mention only what changed, given a rename, an addition and a removal', () => {
    const changes = toGroupChanges(family, {
      name: family.name,
      guests: [
        { guestId: 'family-Inès', name: 'Inès' },
        { guestId: 'family-Agathe', name: 'Agate' },
        { name: 'Lucien' },
      ],
    });

    expect(changes).toEqual({
      guests: [{ id: 'family-Agathe', name: 'Agate' }, { name: 'Lucien' }],
      removedGuestIds: ['family-Paul'],
    });
  });

  it('should mention the group name only, given the same guests', () => {
    const changes = toGroupChanges(couple, { ...toFormValues(couple), name: 'Les voisins' });

    expect(changes).toEqual({ name: 'Les voisins', guests: [], removedGuestIds: [] });
  });

  it('should give nothing to send, given the same names', () => {
    expect(toGroupChanges(couple, toFormValues(couple))).toBeNull();
  });
});
