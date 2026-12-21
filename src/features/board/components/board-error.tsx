interface RetryProps {
  readonly retrying: boolean;
  readonly onRetry: () => void;
}

function RetryButton({ retrying, onRetry }: RetryProps) {
  return (
    <button type="button" className="btn btn-soft" onClick={onRetry} disabled={retrying}>
      {retrying ? 'Nouvel essai…' : 'Réessayer'}
    </button>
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
      <p className="text-secondary">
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
      className="mx-4 flex flex-wrap items-center justify-between gap-3 rounded-box bg-accent/10 px-4 py-3 text-sm sm:mx-6"
    >
      Le serveur ne répond pas : ce tableau n&apos;est peut-être plus à jour.
      <RetryButton {...props} />
    </div>
  );
}
