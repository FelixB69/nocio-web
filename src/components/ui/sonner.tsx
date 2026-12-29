'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      theme="light"
      offset={{ bottom: 'var(--toast-offset)' }}
      mobileOffset={{ bottom: 'var(--toast-offset)' }}
      containerAriaLabel="Notifications"
      className="font-sans!"
      icons={{
        success: <CircleCheck className="size-5 text-success" aria-hidden />,
        error: <CircleAlert className="size-5" aria-hidden />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'alert w-full border-transparent bg-primary text-sm text-primary-content focus-visible:outline-2!',
          error: 'bg-error!',
          title: 'font-semibold',
          actionButton:
            'btn border-transparent bg-base-100 text-primary btn-sm pointer-coarse:h-12',
        },
      }}
    />
  );
}
