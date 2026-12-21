import { RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface RetryProps {
  readonly retrying: boolean;
  readonly onRetry: () => void;
}

function RetryButton({ retrying, onRetry }: RetryProps) {
  return (
    <Button variant="outline" onClick={onRetry} disabled={retrying}>
      <RotateCw aria-hidden className={cn(retrying && 'motion-safe:animate-spin')} />
      Réessayer
    </Button>
  );
}

/** Nothing could be loaded. */
export function BoardError(props: RetryProps) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-20 text-center"
    >
      <h2 className="text-xl font-semibold">Le tableau n&apos;a pas pu être chargé</h2>
      <p className="text-muted-foreground">
        Le serveur ne répond pas. Vos tickets ne sont pas perdus : réessayez dans un instant.
      </p>
      <RetryButton {...props} />
    </div>
  );
}

/** The board shows, but the last refresh failed. */
export function StaleBoardNotice(props: RetryProps) {
  return (
    <div
      role="status"
      className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-input px-4 py-2.5 text-sm sm:mx-6"
    >
      Le serveur ne répond pas : ce tableau n&apos;est peut-être plus à jour.
      <RetryButton {...props} />
    </div>
  );
}
