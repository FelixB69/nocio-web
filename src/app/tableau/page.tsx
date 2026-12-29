import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SessionGate } from '@/features/auth/components/session-gate';
import { BoardHeader } from '@/features/board/components/board-header';
import { BoardSkeleton } from '@/features/board/components/board-skeleton';
import { BoardView } from '@/features/board/components/board-view';

export const metadata: Metadata = { title: 'Tableau · Nocio' };

export default function BoardPage() {
  const loading = (
    <>
      <BoardHeader disabled />
      <main className="pt-5 max-lg:pb-20">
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
