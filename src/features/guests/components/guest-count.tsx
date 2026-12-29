'use client';

import Link from 'next/link';
import { useGuestGroups } from '../hooks/use-guest-groups';
import { countGuests, guestsLabel } from '../lib/guests';

export function GuestCount() {
  const { groups } = useGuestGroups();
  if (!groups) return null;

  const total = countGuests(groups);

  return (
    <Link
      href="/invites"
      className="group relative flex shrink-0 flex-col gap-0.5 outline-none after:absolute after:-inset-1.5 after:rounded-box after:outline-primary focus-visible:after:outline-2"
    >
      <span className="text-xl font-bold tabular-nums">{total}</span>
      <span className="text-sm text-secondary group-hover:text-primary">{guestsLabel(total)}</span>
    </Link>
  );
}
