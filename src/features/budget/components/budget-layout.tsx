import type { ReactNode } from 'react';
import { AppHeader } from '@/components/app-header';
import { BUDGET_HEADING_ID } from '../lib/focus';

interface BudgetLayoutProps {
  readonly title?: string;
  readonly onAdd?: () => void;
  readonly children: ReactNode;
}

export function BudgetLayout({ title = 'Budget', onAdd, children }: BudgetLayoutProps) {
  return (
    <>
      <AppHeader disabled={!onAdd}>
        <button
          type="button"
          className="btn btn-primary max-sm:px-3"
          onClick={onAdd}
          disabled={!onAdd}
        >
          <span>
            Ajouter<span className="max-sm:sr-only"> une dépense</span>
          </span>
        </button>
      </AppHeader>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-6 pt-8 pb-8 max-lg:pb-28">
        <h1
          id={BUDGET_HEADING_ID}
          tabIndex={-1}
          className="text-4xl font-bold tabular-nums outline-none"
        >
          {title}
        </h1>
        {children}
      </main>
    </>
  );
}

export function BudgetSkeleton() {
  return (
    <BudgetLayout>
      <div role="status" className="flex flex-col gap-5">
        <span className="sr-only">Chargement du budget…</span>
        <div aria-hidden className="flex gap-2">
          <div className="h-20 flex-1 rounded-box bg-neutral" />
          <div className="h-20 flex-1 rounded-box bg-success" />
        </div>
        <div aria-hidden className="flex flex-col">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex h-20 items-center border-b last:border-b-0">
              <div className="h-4 w-2/5 animate-pulse rounded-field bg-base-300" />
            </div>
          ))}
        </div>
      </div>
    </BudgetLayout>
  );
}
