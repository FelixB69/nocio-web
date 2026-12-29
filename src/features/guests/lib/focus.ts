import type { GuestGroup } from '@/lib/api/types';

export const GUESTS_HEADING_ID = 'guests-heading';
export const guestGroupButtonId = (id: string) => `guest-group-${id}`;

export function focusNextIfLost(shown: GuestGroup[], id: string): void {
  const index = shown.findIndex((group) => group.id === id);
  const next = shown[index + 1] ?? shown[index - 1];
  const target = next ? guestGroupButtonId(next.id) : GUESTS_HEADING_ID;
  setTimeout(() => {
    if (document.activeElement === document.body) document.getElementById(target)?.focus();
  }, 50);
}
