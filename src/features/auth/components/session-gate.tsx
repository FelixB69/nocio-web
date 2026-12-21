'use client';

import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { BoardError } from '@/features/board/components/board-error';
import { WeddingSetup } from '@/features/wedding/components/wedding-setup';
import { useMe } from '../hooks/use-me';

interface SessionGateProps {
  readonly loading: ReactNode;
  readonly children: ReactNode;
}

export function SessionGate({ loading, children }: SessionGateProps) {
  const { data: me, isError, isFetching, refetch } = useMe();

  if (me === undefined) {
    return isError ? (
      <main>
        <BoardError retrying={isFetching} onRetry={() => void refetch()} />
      </main>
    ) : (
      loading
    );
  }
  if (me === null) redirect('/connexion');
  if (me.weddingId === null) return <WeddingSetup name={me.name} />;
  return children;
}
