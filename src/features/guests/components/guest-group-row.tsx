'use client';

import { useState } from 'react';
import type { Guest, GuestGroup, GuestStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { guestGroupButtonId } from '../lib/focus';
import { describeNames, describeSize, sharedStatus } from '../lib/guests';
import { GuestStatusMenu } from './guest-status-menu';

interface GuestGroupRowProps {
  readonly group: GuestGroup;
  readonly filter: GuestStatus | null;
  readonly onEdit: (group: GuestGroup) => void;
  readonly onAnswer: (group: GuestGroup, guests: Guest[], status: GuestStatus) => void;
}

export function GuestGroupRow({ group, filter, onEdit, onAnswer }: GuestGroupRowProps) {
  const [separate, setSeparate] = useState(false);
  const { name, guests } = group;
  const guestNames = describeNames(guests);
  const isNamedAfterGuests = name === guestNames;
  const status = sharedStatus(group);
  const grouped = status !== null && (!separate || guests.length === 1);
  const shown = filter === null ? guests : guests.filter((guest) => guest.status === filter);

  return (
    <li className="border-b py-1 last:border-b-0">
      <div className="relative -mx-3 flex min-h-18 items-center justify-between gap-3 rounded-box px-3 transition-colors hover:bg-neutral/60">
        <div className="flex min-w-0 flex-col items-start py-1.5">
          <button
            id={guestGroupButtonId(group.id)}
            type="button"
            onClick={() => onEdit(group)}
            className={cn(
              'cursor-pointer text-left wrap-anywhere outline-none after:absolute after:inset-0 after:rounded-box after:-outline-offset-2 after:outline-primary focus-visible:after:outline-2',
              isNamedAfterGuests ? 'font-names leading-[1.8]' : 'font-semibold',
            )}
          >
            <span className="sr-only">Modifier </span>
            {name}
          </button>
          {grouped && !isNamedAfterGuests ? (
            <span className="font-names text-sm leading-[1.8] wrap-anywhere text-secondary">
              {guestNames}
            </span>
          ) : (
            guests.length > 1 && (
              <span className="text-sm text-secondary">{describeSize(guests.length)}</span>
            )
          )}
        </div>
        {grouped && (
          <GuestStatusMenu
            guests={guests}
            status={status}
            onAnswer={(answered, answer) => onAnswer(group, answered, answer)}
            onSeparate={guests.length > 1 ? () => setSeparate(true) : undefined}
          />
        )}
      </div>

      {!grouped && (
        <ul className="flex flex-col pb-2 pl-6">
          {shown.map((guest) => (
            <li key={guest.id} className="flex min-h-12 items-center justify-between gap-3">
              <span className="min-w-0 font-names text-sm leading-[1.8] wrap-anywhere">
                {guest.name}
              </span>
              <GuestStatusMenu
                guests={[guest]}
                status={guest.status}
                onAnswer={(answered, answer) => {
                  setSeparate(true);
                  onAnswer(group, answered, answer);
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
