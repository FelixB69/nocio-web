import { drawSymbol } from '@/lib/symbol';
import { cn } from '@/lib/utils';

const { viewBox, seats } = drawSymbol(12);

export function CountdownSymbol({ months }: { readonly months?: number }) {
  return (
    <svg
      viewBox={viewBox}
      className={cn(
        'size-12 shrink-0',
        // Still while loading: a turning symbol would pass for a spinner.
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
            index >= (months ?? 0) ? 'fill-accent' : index < 2 ? 'fill-couple' : 'fill-primary'
          }
        />
      ))}
    </svg>
  );
}
