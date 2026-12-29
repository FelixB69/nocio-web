import type { ReactNode } from 'react';
import { Logo } from './logo';

interface CenteredPageProps {
  readonly title: string;
  readonly firstName?: string;
  readonly children: ReactNode;
}

export function CenteredPage({ title, firstName, children }: CenteredPageProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-accent sm:items-center sm:justify-center sm:px-6 sm:py-12">
      <header className="flex flex-col items-center gap-4 px-6 pt-14 pb-10 text-center sm:pt-0">
        <Logo className="w-44" />
        {firstName && (
          <p className="max-w-sm font-names text-2xl leading-[1.8] wrap-anywhere">{firstName}</p>
        )}
      </header>
      <main className="flex w-full flex-1 flex-col gap-6 rounded-t-panel bg-base-100 px-6 py-8 sm:max-w-md sm:flex-none sm:rounded-panel sm:p-10">
        <h1 className="text-4xl font-bold text-balance">{title}</h1>
        {children}
      </main>
    </div>
  );
}
