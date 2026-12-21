'use client';

import { X } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

interface DialogProps extends Pick<
  ComponentProps<typeof DialogPrimitive.Content>,
  'children' | 'onEscapeKeyDown' | 'onInteractOutside'
> {
  readonly open: boolean;
  readonly modal?: boolean;
  readonly title: string;
  readonly description: string;
  readonly onClose: () => void;
}

/** Radix rather than a native `<dialog>`, which would cover the toasts and make them inert. */
export function Dialog({
  open,
  modal = true,
  title,
  description,
  onClose,
  children,
  ...contentProps
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} modal={modal} onOpenChange={(next) => !next && onClose()}>
      <DialogPrimitive.Portal>
        <div className="modal-open modal modal-bottom duration-150 sm:modal-middle">
          <DialogPrimitive.Content
            className="relative modal-box flex max-h-[calc(100dvh-2rem)] flex-col gap-5 shadow-lg outline-none"
            {...contentProps}
          >
            <header className="flex flex-col gap-1">
              <DialogPrimitive.Title className="text-base font-semibold">
                {title}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-sm text-secondary">
                {description}
              </DialogPrimitive.Description>
            </header>
            {children}
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** For a dialog without a "Annuler" button. Comes last, so as not to take the initial focus. */
export function DialogCloseButton() {
  return (
    <DialogPrimitive.Close
      aria-label="Fermer"
      className="btn absolute top-4 right-4 btn-square btn-ghost btn-sm"
    >
      <X className="size-4" aria-hidden />
    </DialogPrimitive.Close>
  );
}
