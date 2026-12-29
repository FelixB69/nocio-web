'use client';

import { X } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useState, type ComponentProps } from 'react';

export const ownEscape = { 'data-own-escape': true };

export function keepDialogOpenOnEscape(event: KeyboardEvent): void {
  const target = event.target as Element | null;
  if (target?.closest('[data-own-escape]')) event.preventDefault();
}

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
        <div className="modal-open modal modal-bottom bg-black/40 duration-150 sm:modal-middle">
          <DialogContent {...contentProps}>
            <header className="flex flex-col gap-2 pr-10">
              <DialogPrimitive.Title className="text-2xl font-bold">{title}</DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-sm text-secondary">
                {description}
              </DialogPrimitive.Description>
            </header>
            {children}
          </DialogContent>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function DialogContent(props: ComponentProps<typeof DialogPrimitive.Content>) {
  const [opener] = useState(() => document.activeElement);

  return (
    <DialogPrimitive.Content
      className="relative modal-box flex max-h-[calc(100dvh-2rem)] flex-col gap-6 rounded-t-panel shadow-none outline-none sm:rounded-panel sm:p-8"
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        const isFocusLost = document.activeElement === document.body;
        if (isFocusLost && opener instanceof HTMLElement) opener.focus();
      }}
      {...props}
    />
  );
}

export function DialogCloseButton() {
  return (
    <DialogPrimitive.Close
      aria-label="Fermer"
      className="btn absolute top-4 right-4 btn-square btn-ghost sm:top-6 sm:right-6"
    >
      <X className="size-5" aria-hidden />
    </DialogPrimitive.Close>
  );
}
