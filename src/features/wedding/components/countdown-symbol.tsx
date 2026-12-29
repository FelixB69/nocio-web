import type { ReactNode } from 'react';
import { drawSymbol } from '@/lib/symbol';
import { cn } from '@/lib/utils';

const { viewBox, seats } = drawSymbol(12);

interface CountdownSymbolProps {
  readonly months?: number;
  readonly children?: ReactNode;
}

export function CountdownSymbol({ months, children }: CountdownSymbolProps) {
  return (
    <div className="group relative size-64 shrink-0">
      <svg
        viewBox={viewBox}
        className={cn(
          'size-full',
          months !== undefined &&
            'animate-turn transition-[rotate] duration-700 group-hover:rotate-360',
        )}
        aria-hidden
      >
        {seats.map((seat, index) => (
          <path
            key={seat}
            d={seat}
            className={
              index >= (months ?? 0)
                ? 'fill-free-on-accent'
                : index < 2
                  ? 'fill-couple'
                  : 'fill-primary'
            }
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}
