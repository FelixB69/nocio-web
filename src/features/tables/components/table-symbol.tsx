import { drawSymbol } from '@/lib/symbol';
import { cn } from '@/lib/utils';
import type { Seat } from '../lib/seating-plan';
import { SEAT_COLORS } from './seat-icon';

const MIN_INNER_RADIUS = 32;

interface TableSymbolProps {
  readonly name?: string;
  readonly seats: Seat[];
}

export function TableSymbol({ name, seats }: TableSymbolProps) {
  const { viewBox, seats: outlines } = drawSymbol(seats.length, MIN_INNER_RADIUS);

  return (
    <span className="relative grid size-full place-items-center" aria-hidden>
      <svg viewBox={viewBox} className="size-full">
        {seats.map((seat, index) => (
          <path key={index} d={outlines[index]} className={SEAT_COLORS[seat]} />
        ))}
      </svg>
      {name && (
        <span
          className={cn(
            'absolute w-[46%] text-center leading-tight font-bold wrap-anywhere',
            nameStyle(name),
          )}
        >
          {name}
        </span>
      )}
    </span>
  );
}

function nameStyle(name: string): string {
  const longestWord = Math.max(...name.split(/\s+/).map(({ length }) => length));
  if (longestWord > 9) return 'text-xs hyphens-auto';
  if (name.length > 16) return 'text-xs';
  return longestWord > 7 || name.length > 9 ? 'text-sm' : 'text-base';
}
