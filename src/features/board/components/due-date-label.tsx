'use client';

import type { TicketStatus } from '@/lib/api/types';
import { useToday } from '@/lib/use-today';
import { cn } from '@/lib/utils';
import { describeDueDate, isLate } from '../lib/due-date';

interface DueDateLabelProps {
  readonly dueDate: string;
  readonly status: TicketStatus;
}

export function DueDateLabel({ dueDate, status }: DueDateLabelProps) {
  const today = useToday();

  return (
    <p
      className={cn(
        'text-sm',
        isLate({ dueDate, status }, today) ? 'font-semibold text-error' : 'text-secondary',
      )}
    >
      <span className="sr-only">Échéance : </span>
      <time dateTime={dueDate}>{describeDueDate(dueDate, status, today)}</time>
    </p>
  );
}
