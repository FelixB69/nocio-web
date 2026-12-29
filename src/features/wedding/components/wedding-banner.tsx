'use client';

import { Pencil } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { Wedding } from '@/lib/api/types';
import { daysUntil, formatDay } from '@/lib/days';
import { useToday } from '@/lib/use-today';
import { cn } from '@/lib/utils';
import { useWedding } from '../hooks/use-wedding';
import { describeCloseDay, elapsedMonths } from '../lib/countdown';
import { describeCouple } from '../lib/couple';
import { CountdownSymbol } from './countdown-symbol';
import { WeddingDateDialog } from './wedding-date-dialog';

export function WeddingBanner() {
  const { data: wedding, isError, isFetching, refetch } = useWedding();

  if (wedding) return <LoadedWeddingBanner wedding={wedding} />;
  if (!isError) return <WeddingBannerSkeleton />;
  return (
    <WeddingBannerLayout symbol={<CountdownSymbol />}>
      <p role="alert">Le compte à rebours n&apos;a pas pu être chargé.</p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => void refetch()}
        disabled={isFetching}
      >
        {isFetching ? 'Nouvel essai…' : 'Réessayer'}
      </button>
    </WeddingBannerLayout>
  );
}

export function WeddingBannerSkeleton() {
  return (
    <WeddingBannerLayout symbol={<CountdownSymbol />}>
      <div className="h-12" />
    </WeddingBannerLayout>
  );
}

function LoadedWeddingBanner({ wedding }: { readonly wedding: Wedding }) {
  const { date, memberNames } = wedding;
  const today = useToday();
  const [editing, setEditing] = useState(false);
  const edit = () => setEditing(true);

  return (
    <>
      {date === null ? (
        <WeddingBannerLayout names={memberNames} symbol={<CountdownSymbol />}>
          <p className="text-xl font-bold text-balance">Quand vous mariez-vous&nbsp;?</p>
          <button type="button" className="btn btn-primary" onClick={edit}>
            Choisir la date
          </button>
        </WeddingBannerLayout>
      ) : (
        <DatedWeddingBanner names={memberNames} date={date} today={today} onEdit={edit} />
      )}
      <WeddingDateDialog
        open={editing}
        date={date}
        today={today}
        onClose={() => setEditing(false)}
      />
    </>
  );
}

interface DatedWeddingBannerProps {
  readonly names: string[];
  readonly date: string;
  readonly today: string;
  readonly onEdit: () => void;
}

function DatedWeddingBanner({ names, date, today, onEdit }: DatedWeddingBannerProps) {
  const days = daysUntil(date, today);
  const closeDay = describeCloseDay(days);

  return (
    <WeddingBannerLayout
      names={names}
      symbol={
        <CountdownSymbol months={elapsedMonths(date, today)}>
          {closeDay === null && (
            <p className="flex flex-col items-center">
              <span className={cn('font-bold', days > 999 ? 'text-4xl' : 'text-countdown')}>
                {days}
              </span>{' '}
              <span className="text-xl font-semibold">jours</span>
            </p>
          )}
        </CountdownSymbol>
      }
    >
      {closeDay && <p className="text-xl font-bold">{closeDay}</p>}
      <button
        type="button"
        className="flex min-h-12 cursor-pointer items-center gap-2 rounded-box px-3 decoration-1 underline-offset-4 hover:underline"
        onClick={onEdit}
      >
        <span className="inline-block first-letter:uppercase">{formatDay(date)}</span>
        <span className="sr-only">Modifier la date</span>
        <Pencil className="size-4 shrink-0" aria-hidden />
      </button>
    </WeddingBannerLayout>
  );
}

interface WeddingBannerLayoutProps {
  readonly names?: string[];
  readonly symbol: ReactNode;
  readonly children: ReactNode;
}

function WeddingBannerLayout({ names, symbol, children }: WeddingBannerLayoutProps) {
  return (
    <section
      aria-label="Compte à rebours"
      className="flex flex-col items-center justify-center gap-3 bg-accent px-6 pt-5 pb-4 text-center lg:w-1/2 lg:gap-6 lg:py-12"
    >
      <h1 className="min-h-[1.8em] max-w-full font-names text-2xl leading-[1.8] wrap-anywhere lg:text-4xl lg:leading-[1.8]">
        {names ? describeCouple(names) : <span className="sr-only">Accueil</span>}
      </h1>
      {symbol}
      {children}
    </section>
  );
}
