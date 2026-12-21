'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      theme="light"
      containerAriaLabel="Notifications"
      // The styles of Sonner come outside of any layer: only "!" overrides them.
      className="font-sans!"
      icons={{
        success: <CircleCheck className="size-5 text-success-strong" aria-hidden />,
        error: <CircleAlert className="size-5 text-error" aria-hidden />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: 'alert w-full border-base-300 bg-base-100 shadow-sm focus-visible:outline-2!',
          title: 'font-semibold',
          description: 'text-secondary',
          actionButton: 'btn btn-ghost btn-primary btn-sm text-sm',
        },
      }}
    />
  );
}
