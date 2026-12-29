'use client';

import { ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuChoice,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import type { Guest, GuestStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { describeNames } from '../lib/guests';
import { answerLabel, GUEST_STATUSES, STATUS_COLORS } from '../lib/statuses';

interface GuestStatusMenuProps {
  readonly guests: Guest[];
  readonly status: GuestStatus;
  readonly onAnswer: (guests: Guest[], status: GuestStatus) => void;
  readonly onSeparate?: () => void;
}

export function GuestStatusMenu({ guests, status, onAnswer, onSeparate }: GuestStatusMenuProps) {
  return (
    <DropdownMenu
      trigger={
        <button
          type="button"
          className={cn(
            'btn relative z-10 shrink-0 gap-1.5 border-transparent btn-sm after:absolute after:-inset-2',
            STATUS_COLORS[status],
          )}
        >
          <span className="sr-only">{describeNames(guests)} : </span>
          {answerLabel(status, guests.length)}
          <ChevronDown className="size-3.5" aria-hidden />
        </button>
      }
    >
      {GUEST_STATUSES.map((choice) => (
        <DropdownMenuChoice
          key={choice}
          checked={choice === status}
          onSelect={() => choice !== status && onAnswer(guests, choice)}
        >
          {answerLabel(choice, guests.length)}
        </DropdownMenuChoice>
      ))}
      {onSeparate && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onSeparate}>Une réponse par personne</DropdownMenuItem>
        </>
      )}
    </DropdownMenu>
  );
}
