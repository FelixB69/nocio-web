import type { GuestStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { GUEST_STATUSES, STATUS_COLORS, tileLabel } from '../lib/statuses';

interface GuestTilesProps {
  readonly counts: Record<GuestStatus, number>;
  readonly active: GuestStatus | null;
  readonly onChange: (status: GuestStatus | null) => void;
}

export function GuestTiles({ counts, active, onChange }: GuestTilesProps) {
  return (
    <div role="group" aria-label="Filtrer par réponse" className="flex gap-2">
      {GUEST_STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={active === status}
          onClick={() => onChange(active === status ? null : status)}
          className={cn(
            'flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5 rounded-box border-2 border-transparent px-3 pt-3 pb-2.5 text-left transition-colors hover:border-primary/40 aria-pressed:border-primary',
            STATUS_COLORS[status],
          )}
        >
          <span className="text-4xl font-bold tabular-nums">{counts[status]}</span>
          <span className="text-sm">{tileLabel(status, counts[status])}</span>
        </button>
      ))}
    </div>
  );
}
