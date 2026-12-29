interface RetryProps {
  readonly retrying: boolean;
  readonly onRetry: () => void;
}

function RetryButton({ retrying, onRetry }: RetryProps) {
  return (
    <button type="button" className="btn btn-neutral" onClick={onRetry} disabled={retrying}>
      {retrying ? 'Nouvel essai…' : 'Réessayer'}
    </button>
  );
}

export function BoardError(props: RetryProps) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-20 text-center"
    >
      <h2 className="text-2xl font-bold">Le tableau n&apos;a pas pu être chargé</h2>
      <p className="text-secondary">
        Nocio ne répond pas. Vos tickets ne sont pas perdus : réessayez dans un instant.
      </p>
      <RetryButton {...props} />
    </div>
  );
}

export function StaleBoardNotice(props: RetryProps) {
  return (
    <div
      role="status"
      className="mx-6 flex flex-wrap items-center justify-between gap-3 rounded-box bg-accent px-4 py-3"
    >
      Nocio ne répond pas : ce tableau n&apos;est peut-être plus à jour.
      <RetryButton {...props} />
    </div>
  );
}
