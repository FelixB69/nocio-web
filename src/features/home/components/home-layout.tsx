import type { ReactNode } from 'react';
import { AppHeader } from '@/components/app-header';
import { WeddingBannerSkeleton } from '@/features/wedding/components/wedding-banner';
import { WEEK_HEADING_ID } from '../lib/focus';

interface HomeLayoutProps {
  readonly disabled?: boolean;
  readonly banner: ReactNode;
  readonly children: ReactNode;
}

export function HomeLayout({ disabled, banner, children }: HomeLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader disabled={disabled} />
      <main className="flex flex-1 flex-col lg:flex-row">
        {banner}
        <section
          aria-labelledby={WEEK_HEADING_ID}
          className="flex flex-col gap-1 px-6 pt-6 pb-8 max-lg:mx-auto max-lg:w-full max-lg:max-w-3xl max-lg:pb-28 lg:w-1/2 lg:justify-center lg:px-16 lg:py-12"
        >
          <h2 id={WEEK_HEADING_ID} tabIndex={-1} className="text-xl font-bold outline-none">
            À faire cette semaine
          </h2>
          {children}
        </section>
      </main>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <HomeLayout disabled banner={<WeddingBannerSkeleton />}>
      <WeekSkeleton />
    </HomeLayout>
  );
}

export function WeekSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Chargement des tâches…</span>
      <div aria-hidden className="flex flex-col">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex h-16 items-center gap-3.5 border-b last:border-b-0">
            <div className="size-6 shrink-0 animate-pulse rounded-md bg-base-300" />
            <div className="h-4 w-2/5 animate-pulse rounded-field bg-base-300" />
          </div>
        ))}
      </div>
    </div>
  );
}
