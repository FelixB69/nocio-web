import type { TicketStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { COLUMN_LABELS, COLUMN_TILES } from '../lib/columns';

const TICKETS_PER_COLUMN: Record<TicketStatus, number> = { TODO: 3, IN_PROGRESS: 2, DONE: 1 };
const STATUSES = Object.keys(COLUMN_LABELS) as TicketStatus[];

export function BoardSkeleton() {
  return (
    <div
      role="status"
      className="flex gap-2 overflow-hidden px-4 pb-8 lg:grid lg:grid-cols-3 lg:gap-4"
    >
      <span className="sr-only">Chargement du tableau…</span>
      {STATUSES.map((status) => (
        <div
          key={status}
          aria-hidden
          className="flex w-[85vw] max-w-sm shrink-0 flex-col gap-3 p-2 lg:w-auto lg:max-w-none"
        >
          <p
            className={cn(
              'flex h-22 flex-col justify-end rounded-box px-4 pb-3 font-semibold',
              COLUMN_TILES[status],
            )}
          >
            {COLUMN_LABELS[status]}
          </p>
          <div className="flex flex-col rounded-box bg-base-100">
            {Array.from({ length: TICKETS_PER_COLUMN[status] }, (_, index) => (
              <div key={index} className="flex flex-col gap-3 border-b px-4 py-4 last:border-b-0">
                <div className="h-4 w-4/5 animate-pulse rounded-field bg-base-300" />
                <div className="h-3 w-full animate-pulse rounded-field bg-base-300" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
