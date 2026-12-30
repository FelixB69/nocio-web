import type { Guest } from '@/lib/api/types';
import { focusIfLost } from '@/lib/focus-if-lost';

export const TABLES_HEADING_ID = 'tables-heading';
export const PANEL_HEADING_ID = 'table-panel-heading';
export const tableButtonId = (id: string) => `table-${id}`;
export const seatedGuestId = (id: string) => `seated-guest-${id}`;

export function focusNextGuestIfLost(guests: Guest[], id: string): void {
  const index = guests.findIndex((guest) => guest.id === id);
  const next = guests[index + 1] ?? guests[index - 1];
  focusIfLost(...(next ? [seatedGuestId(next.id)] : []), PANEL_HEADING_ID);
}
