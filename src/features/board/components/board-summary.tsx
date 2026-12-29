import type { ReactNode } from 'react';
import { GuestCount } from '@/features/guests/components/guest-count';
import { Countdown, CountdownSkeleton } from '@/features/wedding/components/countdown';

export function BoardSummary() {
  return (
    <BoardSummaryLayout>
      <Countdown />
      <GuestCount />
    </BoardSummaryLayout>
  );
}

export function BoardSummarySkeleton() {
  return (
    <BoardSummaryLayout>
      <CountdownSkeleton />
    </BoardSummaryLayout>
  );
}

function BoardSummaryLayout({ children }: { readonly children: ReactNode }) {
  return <div className="flex items-start gap-6 px-6 pt-5 sm:gap-10">{children}</div>;
}
