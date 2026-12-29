'use client';

import { useRef, useState } from 'react';
import { Calendar } from '@/components/calendar';
import { FormField } from '@/components/form-field';
import { ownEscape } from '@/components/ui/dialog';
import { formatDay } from '@/lib/days';
import { useToday } from '@/lib/use-today';

const showWhole = (node: HTMLElement | null) => node?.scrollIntoView({ block: 'nearest' });

interface DueDateFieldProps {
  readonly id: string;
  readonly value: string | null;
  readonly onChange: (dueDate: string | null) => void;
}

export function DueDateField({ id, value, onChange }: DueDateFieldProps) {
  const today = useToday();
  const [choosing, setChoosing] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const label = value === null ? 'Sans échéance' : formatDay(value);

  const stopChoosing = () => {
    setChoosing(false);
    setTimeout(() => buttonRef.current?.focus());
  };
  const choose = (dueDate: string | null) => {
    onChange(dueDate);
    stopChoosing();
  };

  return (
    <div className="flex flex-col gap-3">
      <FormField id={id} label="Échéance" hint="(facultative)">
        <div className="flex flex-wrap gap-2">
          <button
            ref={buttonRef}
            id={id}
            type="button"
            className="select min-w-48 flex-1 cursor-pointer text-left"
            aria-label={`Échéance : ${label}`}
            aria-expanded={choosing}
            data-state={choosing ? 'open' : 'closed'}
            onClick={() => setChoosing(!choosing)}
          >
            <span className="inline-block first-letter:uppercase">{label}</span>
          </button>
          {value !== null && (
            <button type="button" className="btn btn-neutral" onClick={() => choose(null)}>
              Retirer l&apos;échéance
            </button>
          )}
        </div>
      </FormField>
      {choosing && (
        <div
          ref={showWhole}
          {...ownEscape}
          onKeyDown={(event) => {
            if (event.key === 'Escape') stopChoosing();
          }}
        >
          <Calendar day={value} today={today} onChange={choose} />
        </div>
      )}
    </div>
  );
}
