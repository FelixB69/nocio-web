import type {
  AnswerForGuestsInput,
  Guest,
  GuestGroup,
  GuestStatus,
  UpdateGuestGroupInput,
} from '@/lib/api/types';
import type { GuestGroupFormValues } from '../schemas/guest-group-form.schema';

export interface GroupAnswers extends AnswerForGuestsInput {
  readonly groupId: string;
}

const list = new Intl.ListFormat('fr');
const NUMBERS = ['Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix'];

export const describeNames = (guests: readonly Pick<Guest, 'name'>[]): string =>
  list.format(guests.map(({ name }) => name));

export const describeSize = (size: number): string => `${NUMBERS[size - 2] ?? size} personnes`;

export const countGuests = (groups: GuestGroup[]): number =>
  groups.reduce((total, { guests }) => total + guests.length, 0);

export const guestsLabel = (people: number): string => (people > 1 ? 'invités' : 'invité');

export const describePendingGuests = (people: number): string =>
  `${people} ${guestsLabel(people)} ${people > 1 ? "n'ont" : "n'a"} pas répondu`;

export function countByStatus(groups: GuestGroup[]): Record<GuestStatus, number> {
  const counts = { ATTENDING: 0, PENDING: 0, DECLINED: 0 };
  for (const { status } of groups.flatMap(({ guests }) => guests)) counts[status] += 1;
  return counts;
}

export function filterByStatus(groups: GuestGroup[], status: GuestStatus | null): GuestGroup[] {
  if (status === null) return groups;
  return groups.filter(({ guests }) => guests.some((guest) => guest.status === status));
}

export function sharedStatus({ guests }: GuestGroup): GuestStatus | null {
  const first = guests[0]?.status ?? null;
  return guests.every(({ status }) => status === first) ? first : null;
}

export function applyAnswers(
  groups: GuestGroup[],
  { groupId, answers }: GroupAnswers,
): GuestGroup[] {
  const statuses = new Map(answers.map(({ guestId, status }) => [guestId, status]));
  return groups.map((group) =>
    group.id === groupId
      ? {
          ...group,
          guests: group.guests.map((guest) => ({
            ...guest,
            status: statuses.get(guest.id) ?? guest.status,
          })),
        }
      : group,
  );
}

export const toFormValues = ({ name, guests }: GuestGroup): GuestGroupFormValues => ({
  name,
  guests: guests.map(({ id, name }) => ({ guestId: id, name })),
});

export function toGroupChanges(
  { name, guests }: GuestGroup,
  { name: newGroupName, guests: rows }: GuestGroupFormValues,
): UpdateGuestGroupInput | null {
  const names = new Map(guests.map(({ id, name }) => [id, name]));
  const kept = new Set(rows.map(({ guestId }) => guestId));
  const changed = rows
    .filter(({ guestId, name }) => guestId === undefined || names.get(guestId) !== name)
    .map(({ guestId, name }) => (guestId === undefined ? { name } : { id: guestId, name }));
  const removedGuestIds = guests.map(({ id }) => id).filter((id) => !kept.has(id));

  const isGroupRenamed = newGroupName !== name;

  if (!isGroupRenamed && changed.length + removedGuestIds.length === 0) return null;
  return { ...(isGroupRenamed && { name: newGroupName }), guests: changed, removedGuestIds };
}
