import type { ReactNode } from 'react';

export interface RetryProps {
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

interface LoadErrorProps extends RetryProps {
  readonly title: string;
  readonly children: ReactNode;
}

export function LoadError({ title, children, ...retry }: LoadErrorProps) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-20 text-center"
    >
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="text-secondary">{children}</p>
      <RetryButton {...retry} />
    </div>
  );
}

export function StaleNotice({ children, ...retry }: RetryProps & { readonly children: ReactNode }) {
  return (
    <div
      role="status"
      className="mx-6 flex flex-wrap items-center justify-between gap-3 rounded-box bg-accent px-4 py-3"
    >
      {children}
      <RetryButton {...retry} />
    </div>
  );
}
