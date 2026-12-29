'use client';

import { useSearchParams } from 'next/navigation';
import { readConfirmation } from '../lib/read-confirmation';

export function ConfirmationNotice() {
  const confirmation = readConfirmation(useSearchParams());
  if (!confirmation) return null;

  return (
    <p
      role={confirmation.failed ? 'alert' : 'status'}
      className={confirmation.failed ? 'text-error' : 'rounded-box bg-success px-4 py-3'}
    >
      {confirmation.message}
    </p>
  );
}
