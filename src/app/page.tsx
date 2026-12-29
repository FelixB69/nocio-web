import { Suspense } from 'react';
import { SessionGate } from '@/features/auth/components/session-gate';
import { BoardHeader } from '@/features/board/components/board-header';
import { BoardSkeleton } from '@/features/board/components/board-skeleton';
import { BoardView } from '@/features/board/components/board-view';
import { CountdownSkeleton } from '@/features/wedding/components/countdown';

export default function HomePage() {
  const loading = (
    <>
      <BoardHeader disabled />
      <CountdownSkeleton />
      <main className="pt-5 max-md:pb-20">
        <BoardSkeleton />
      </main>
    </>
  );

  return (
    <Suspense fallback={loading}>
      <SessionGate loading={loading}>
        <BoardView />
      </SessionGate>
    </Suspense>
  );
}
