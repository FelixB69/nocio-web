import type { ReactNode } from 'react';
import { AppHeader } from '@/components/app-header';
import { cn } from '@/lib/utils';
import { GUESTS_HEADING_ID } from '../lib/focus';
import { GUEST_STATUSES, STATUS_COLORS } from '../lib/statuses';

interface GuestsLayoutProps {
  readonly title?: string;
  readonly onAdd?: () => void;
  readonly children: ReactNode;
}

export function GuestsLayout({ title = 'Invités', onAdd, children }: GuestsLayoutProps) {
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
            Ajouter<span className="max-sm:sr-only"> des invités</span>
          </span>
        </button>
      </AppHeader>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-6 pt-8 pb-8 max-lg:pb-28">
        <h1 id={GUESTS_HEADING_ID} tabIndex={-1} className="text-4xl font-bold outline-none">
          {title}
        </h1>
        {children}
      </main>
    </>
  );
}

export function GuestsSkeleton() {
  return (
    <GuestsLayout>
      <div role="status" className="flex flex-col gap-5">
        <span className="sr-only">Chargement des invités…</span>
        <div aria-hidden className="flex gap-2">
          {GUEST_STATUSES.map((status) => (
            <div key={status} className={cn('h-22 flex-1 rounded-box', STATUS_COLORS[status])} />
          ))}
        </div>
        <div aria-hidden className="flex flex-col">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="flex h-20 items-center border-b last:border-b-0">
              <div className="h-4 w-2/5 animate-pulse rounded-field bg-base-300" />
            </div>
          ))}
        </div>
      </div>
    </GuestsLayout>
  );
}
