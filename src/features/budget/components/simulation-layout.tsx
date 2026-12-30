import Link from 'next/link';
import type { ReactNode } from 'react';
import { AppHeader } from '@/components/app-header';
import { BUDGET_HEADING_ID } from '../lib/focus';

interface SimulationLayoutProps {
  readonly title?: string;
  readonly summary?: ReactNode;
  readonly children: ReactNode;
}

export function SimulationLayout({
  title = 'Simulation',
  summary,
  children,
}: SimulationLayoutProps) {
  return (
    <>
      <AppHeader>
        <Link href="/budget" className="btn btn-neutral max-sm:px-3">
          <span>
            Quitter<span className="max-sm:sr-only"> la simulation</span>
          </span>
        </Link>
      </AppHeader>
      <main className="max-lg:pb-28">
        <div className="sticky top-0 z-10 bg-accent">
          <div className="mx-auto flex max-w-3xl flex-col gap-1.5 px-6 py-5">
            <h1
              id={BUDGET_HEADING_ID}
              tabIndex={-1}
              className="text-4xl font-bold tabular-nums outline-none"
            >
              {title}
            </h1>
            {summary}
          </div>
        </div>
        <div className="mx-auto flex max-w-3xl flex-col gap-5 px-6 pt-6 pb-8 [&_button]:scroll-mt-44 [&_input]:scroll-mt-44">
          {children}
        </div>
      </main>
    </>
  );
}

export function SimulationSkeleton() {
  return (
    <SimulationLayout>
      <div role="status" className="flex flex-col">
        <span className="sr-only">Chargement de la simulation…</span>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} aria-hidden className="flex h-20 items-center border-b last:border-b-0">
            <div className="h-4 w-2/5 animate-pulse rounded-field bg-base-300" />
          </div>
        ))}
      </div>
    </SimulationLayout>
  );
}
