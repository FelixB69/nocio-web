import { COLUMN_LABELS } from '../lib/columns';

const TICKETS_PER_COLUMN = [3, 2, 1];

export function BoardSkeleton() {
  return (
    <div
      role="status"
      className="flex gap-2 overflow-hidden px-2 pb-8 sm:px-4 lg:grid lg:grid-cols-3 lg:gap-4"
    >
      <span className="sr-only">Chargement du tableau…</span>
      {Object.values(COLUMN_LABELS).map((label, column) => (
        <div
          key={label}
          aria-hidden
          className="flex w-[85vw] max-w-sm shrink-0 flex-col gap-3 p-2 lg:w-auto lg:max-w-none"
        >
          <p className="font-semibold">{label}</p>
          {Array.from({ length: TICKETS_PER_COLUMN[column] ?? 1 }, (_, index) => (
            // Not the `skeleton` of daisyUI, which is a gradient.
            <div key={index} className="flex flex-col gap-3 rounded-box border p-4">
              <div className="h-4 w-4/5 animate-pulse rounded-field bg-base-300" />
              <div className="h-3 w-full animate-pulse rounded-field bg-base-300" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
