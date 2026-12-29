'use client';

import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { fr } from 'react-day-picker/locale/fr';
import { cn } from '@/lib/utils';
import { toDay, toLocalDate } from '../lib/countdown';

const monthName = new Intl.DateTimeFormat('fr-FR', { month: 'long' });
const monthTitle = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });

const NoCaption = () => <></>;

const DAY_CLASS =
  'mx-auto flex aspect-square w-full max-w-12 cursor-pointer items-center justify-center rounded-full tabular-nums transition-colors hover:bg-neutral disabled:pointer-events-none disabled:text-secondary/45 group-data-today/day:font-bold group-data-selected/day:bg-primary group-data-selected/day:font-semibold group-data-selected/day:text-primary-content';

interface WeddingCalendarProps {
  readonly day: string | null;
  readonly today: string;
  readonly onChange: (day: string) => void;
}

export function WeddingCalendar({ day, today, onChange }: WeddingCalendarProps) {
  const start = toLocalDate(today);
  const firstMonth = new Date(start.getFullYear(), start.getMonth());
  const selected = day === null ? undefined : toLocalDate(day);

  const [month, setMonth] = useState(() => {
    // In December, the current year has almost nothing left to offer.
    if (!selected) return new Date(start.getFullYear(), start.getMonth() + 6);
    return selected > firstMonth ? selected : firstMonth;
  });
  const [choosingMonth, setChoosingMonth] = useState(day === null);
  const year = month.getFullYear();

  const show = (next: Date) => setMonth(next < firstMonth ? firstMonth : next);
  const move = (step: number) =>
    show(
      new Date(year + (choosingMonth ? step : 0), month.getMonth() + (choosingMonth ? 0 : step)),
    );
  const atStart = choosingMonth
    ? year === firstMonth.getFullYear()
    : year === firstMonth.getFullYear() && month.getMonth() === firstMonth.getMonth();

  return (
    <div className="flex flex-col gap-2">
      <div className="-mx-2 flex items-center justify-between">
        <button
          type="button"
          className="btn btn-circle btn-ghost"
          aria-label={choosingMonth ? 'Année précédente' : 'Mois précédent'}
          onClick={() => move(-1)}
          disabled={atStart}
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        {choosingMonth ? (
          <p aria-live="polite" className="text-xl font-bold tabular-nums">
            {year}
          </p>
        ) : (
          <button
            type="button"
            className="btn gap-1.5 btn-ghost px-2 text-xl font-bold max-[375px]:text-base"
            onClick={() => setChoosingMonth(true)}
          >
            <span aria-live="polite" className="inline-block first-letter:uppercase">
              {monthTitle.format(month)}
            </span>
            <span className="sr-only">Changer de mois</span>
            <ChevronDown className="size-4" aria-hidden />
          </button>
        )}
        <button
          type="button"
          className="btn btn-circle btn-ghost"
          aria-label={choosingMonth ? 'Année suivante' : 'Mois suivant'}
          onClick={() => move(1)}
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      {/* Same height for both views, so that the dialog does not jump. */}
      <div className="h-80">
        {choosingMonth ? (
          <div
            role="group"
            aria-label={`Mois de ${year}`}
            className="grid h-full grid-cols-3 gap-2"
          >
            {Array.from({ length: 12 }, (_, index) => {
              const candidate = new Date(year, index);
              const chosen = selected?.getFullYear() === year && selected.getMonth() === index;
              return (
                <button
                  key={index}
                  type="button"
                  autoFocus={index === month.getMonth()}
                  aria-pressed={chosen}
                  disabled={candidate < firstMonth}
                  onClick={() => {
                    setMonth(candidate);
                    setChoosingMonth(false);
                  }}
                  className={cn(
                    'cursor-pointer rounded-box bg-base-200 transition-colors hover:bg-neutral disabled:pointer-events-none disabled:bg-transparent disabled:text-secondary/45 max-[375px]:text-sm',
                    chosen && 'bg-primary font-semibold text-primary-content hover:bg-primary',
                  )}
                >
                  <span className="inline-block first-letter:uppercase">
                    {monthName.format(candidate)}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <DayPicker
            mode="single"
            required
            autoFocus
            hideNavigation
            locale={fr}
            today={start}
            month={month}
            onMonthChange={show}
            startMonth={firstMonth}
            disabled={{ before: start }}
            selected={selected}
            onSelect={(date) => onChange(toDay(date))}
            components={{ MonthCaption: NoCaption }}
            classNames={{
              month_grid: 'w-full table-fixed',
              weekday: 'h-8 text-xs font-normal text-secondary',
              day: 'group/day h-12 p-0',
              day_button: DAY_CLASS,
            }}
          />
        )}
      </div>
    </div>
  );
}
