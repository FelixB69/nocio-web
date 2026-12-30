import { Pencil } from 'lucide-react';
import { formatAmount } from '@/lib/amounts';
import { cn } from '@/lib/utils';

interface BudgetTilesProps {
  readonly maxBudgetInCents: number | null;
  readonly totalInCents: number;
  readonly onEdit: () => void;
}

export function BudgetTiles({ maxBudgetInCents, totalInCents, onEdit }: BudgetTilesProps) {
  if (maxBudgetInCents === null) {
    return (
      <button type="button" className="btn self-start btn-neutral" onClick={onEdit}>
        Fixer un budget maximum
      </button>
    );
  }

  const remaining = maxBudgetInCents - totalInCents;

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={onEdit}
        className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5 rounded-box border-2 border-transparent bg-neutral px-3 pt-3 pb-2.5 text-left transition-colors hover:border-primary/40"
      >
        <span className="text-2xl font-bold tabular-nums">{formatAmount(maxBudgetInCents)}</span>
        <span className="flex items-center gap-1.5 text-sm">
          <span className="sr-only">Modifier le </span>
          maximum
          <Pencil className="size-3.5" aria-hidden />
        </span>
      </button>
      <p
        role="status"
        className={cn(
          'flex min-w-0 flex-1 flex-col gap-1.5 rounded-box border-2 border-transparent px-3 pt-3 pb-2.5',
          remaining < 0 ? 'bg-accent' : 'bg-success',
        )}
      >
        <span className="text-2xl font-bold tabular-nums">{formatAmount(Math.abs(remaining))}</span>
        <span className="text-sm">{remaining < 0 ? 'de trop' : 'encore disponibles'}</span>
      </p>
    </div>
  );
}
