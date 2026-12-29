import type { Guest } from '@/lib/api/types';

export const TABLES_HEADING_ID = 'tables-heading';
export const PANEL_HEADING_ID = 'table-panel-heading';
export const tableButtonId = (id: string) => `table-${id}`;
export const seatedGuestId = (id: string) => `seated-guest-${id}`;

export function focusIfLost(...ids: string[]): void {
  setTimeout(() => {
    if (document.activeElement !== document.body) return;
    ids
      .map((id) => document.getElementById(id))
      .find((element) => element !== null)
      ?.focus();
  }, 50);
}

export function focusNextGuestIfLost(guests: Guest[], id: string): void {
  const index = guests.findIndex((guest) => guest.id === id);
  const next = guests[index + 1] ?? guests[index - 1];
  focusIfLost(...(next ? [seatedGuestId(next.id)] : []), PANEL_HEADING_ID);
}
