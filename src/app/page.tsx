import { Suspense } from 'react';
import { BoardHeader } from '@/features/board/components/board-header';
import { BoardSkeleton } from '@/features/board/components/board-skeleton';
import { BoardView } from '@/features/board/components/board-view';

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <>
          <BoardHeader disabled />
          <main>
            <BoardSkeleton />
          </main>
        </>
      }
    >
      <BoardView />
    </Suspense>
  );
}
