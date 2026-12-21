import { Skeleton } from '@/components/ui/skeleton';
import { COLUMN_LABELS } from '../lib/columns';

const TICKETS_PER_COLUMN = [3, 2, 1];

export function BoardSkeleton() {
  return (
    <div
      role="status"
      className="flex gap-4 overflow-hidden px-4 pb-6 sm:px-6 lg:grid lg:grid-cols-3"
    >
      <span className="sr-only">Chargement du tableau…</span>
      {Object.values(COLUMN_LABELS).map((label, column) => (
        <div
          key={label}
          aria-hidden
          className="flex w-[85vw] max-w-sm shrink-0 flex-col gap-3 rounded-xl bg-muted p-3 lg:w-auto lg:max-w-none"
        >
          <p className="px-1 font-semibold">{label}</p>
          {Array.from({ length: TICKETS_PER_COLUMN[column] ?? 1 }, (_, index) => (
            <div key={index} className="flex flex-col gap-2.5 rounded-lg border bg-card p-3">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-5 w-20" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
