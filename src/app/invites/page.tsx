import type { Metadata } from 'next';
import { SessionGate } from '@/features/auth/components/session-gate';
import { GuestsSkeleton } from '@/features/guests/components/guests-layout';
import { GuestsView } from '@/features/guests/components/guests-view';

export const metadata: Metadata = { title: 'Invités · Nocio' };

export default function GuestsPage() {
  return (
    <SessionGate loading={<GuestsSkeleton />}>
      <GuestsView />
    </SessionGate>
  );
}
