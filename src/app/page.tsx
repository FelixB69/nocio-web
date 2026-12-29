import { Suspense } from 'react';
import { SessionGate } from '@/features/auth/components/session-gate';
import { BoardHeader } from '@/features/board/components/board-header';
import { BoardSkeleton } from '@/features/board/components/board-skeleton';
import { BoardView } from '@/features/board/components/board-view';

export default function HomePage() {
  const loading = (
    <>
      <BoardHeader disabled />
      <main className="pt-5">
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
