'use client';

import { useSearchParams } from 'next/navigation';
import { readConfirmation } from '../lib/read-confirmation';

export function ConfirmationNotice() {
  const confirmation = readConfirmation(useSearchParams());
  if (!confirmation) return null;

  return (
    <p
      role={confirmation.failed ? 'alert' : 'status'}
      className={`text-sm ${confirmation.failed ? 'text-error' : 'text-success-strong'}`}
    >
      {confirmation.message}
    </p>
  );
}
