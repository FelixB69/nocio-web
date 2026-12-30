'use client';

import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { FormField } from '@/components/form-field';
import { COUPLE_SEATS } from '@/features/tables/lib/seating-plan';
import { focusIfLost } from '@/lib/focus-if-lost';
import { SIMULATED_PEOPLE_ID } from '../lib/focus';

interface SimulatedPeopleFieldProps {
  readonly people: number;
  readonly currentPeople: number;
  readonly currentDetail: string;
  readonly onChange: (people: number | null) => void;
}

export function SimulatedPeopleField({
  people,
  currentPeople,
  currentDetail,
  onChange,
}: SimulatedPeopleFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const change = (next: number) => {
    setDraft(null);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-2">
      <FormField id={SIMULATED_PEOPLE_ID} label="Nombre de personnes" hint="(avec vous deux)">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn btn-square btn-neutral"
            aria-label="Une personne de moins"
            disabled={people <= COUPLE_SEATS}
            onClick={() => change(people - 1)}
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <input
            id={SIMULATED_PEOPLE_ID}
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            className="input w-20 pr-4 text-center tabular-nums"
            value={draft ?? people}
            onChange={({ target: { value } }) => {
              setDraft(value);
              if (/^\d+$/.test(value) && Number(value) >= COUPLE_SEATS) onChange(Number(value));
            }}
            onBlur={() => setDraft(null)}
          />
          <button
            type="button"
            className="btn btn-square btn-neutral"
            aria-label="Une personne de plus"
            onClick={() => change(people + 1)}
          >
            <Plus className="size-4" aria-hidden />
          </button>
          {people !== currentPeople && (
            <button
              type="button"
              className="btn btn-ghost max-sm:px-3"
              onClick={() => {
                onChange(null);
                focusIfLost(SIMULATED_PEOPLE_ID);
              }}
            >
              Revenir à {currentPeople}
            </button>
          )}
        </div>
      </FormField>
      <p className="text-sm text-secondary">
        Votre liste en compte {currentPeople} : {currentDetail}.
      </p>
    </div>
  );
}
