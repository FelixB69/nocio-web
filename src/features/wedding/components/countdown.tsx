'use client';

import { Pencil } from 'lucide-react';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { useToday } from '../hooks/use-today';
import { useWedding } from '../hooks/use-wedding';
import { daysUntil, describeDays, elapsedMonths, formatDay } from '../lib/countdown';
import { CountdownSymbol } from './countdown-symbol';
import { WeddingDateDialog } from './wedding-date-dialog';

export function Countdown() {
  const { data: wedding, isError, isFetching, refetch } = useWedding();
  const today = useToday();
  const [editing, setEditing] = useState(false);

  if (!wedding) {
    if (!isError) return <CountdownSkeleton />;
    return (
      <CountdownLayout>
        <p role="alert">La date n&apos;a pas pu être chargée.</p>
        <CountdownButton onClick={() => void refetch()} disabled={isFetching}>
          Réessayer
        </CountdownButton>
      </CountdownLayout>
    );
  }

  const { date } = wedding;
  const edit = () => setEditing(true);

  return (
    <>
      {date === null ? (
        <CountdownLayout>
          <p className="text-xl font-bold text-balance">Quand vous mariez-vous&nbsp;?</p>
          <CountdownButton onClick={edit}>
            Choisir la date
            <Pencil className="size-3.5 shrink-0" aria-hidden />
          </CountdownButton>
        </CountdownLayout>
      ) : (
        <CountdownLayout months={elapsedMonths(date, today)}>
          <p className="text-xl font-bold tabular-nums">{describeDays(daysUntil(date, today))}</p>
          <CountdownButton onClick={edit}>
            <span className="inline-block first-letter:uppercase">{formatDay(date)}</span>
            <span className="sr-only">Modifier la date</span>
            <Pencil className="size-3.5 shrink-0" aria-hidden />
          </CountdownButton>
        </CountdownLayout>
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

export function CountdownSkeleton() {
  return <CountdownLayout />;
}

interface CountdownLayoutProps {
  readonly months?: number;
  readonly children?: ReactNode;
}

function CountdownLayout({ months, children }: CountdownLayoutProps) {
  return (
    <section aria-label="Compte à rebours" className="flex px-6 pt-5">
      <div className="group relative flex min-w-0 items-center gap-3">
        <CountdownSymbol months={months} />
        <div className="flex min-w-0 flex-col items-start gap-0.5">{children}</div>
      </div>
    </section>
  );
}

/** Its clickable area covers the whole countdown. */
function CountdownButton(
  props: Pick<ComponentProps<'button'>, 'children' | 'onClick' | 'disabled'>,
) {
  return (
    <button
      type="button"
      className="flex cursor-pointer items-center gap-2 text-left text-sm text-secondary outline-none after:absolute after:-inset-1.5 after:rounded-box after:outline-primary hover:text-primary focus-visible:after:outline-2"
      {...props}
    />
  );
}
