import type { ReactNode } from 'react';
import { Wordmark } from './wordmark';

interface CenteredPageProps {
  readonly title: string;
  readonly children: ReactNode;
}

export function CenteredPage({ title, children }: CenteredPageProps) {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-8 px-4 py-16 sm:py-24">
      <Wordmark />
      <h1 className="text-xl font-semibold">{title}</h1>
      {children}
    </main>
  );
}
