'use client';

import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DropdownMenuProps {
  readonly trigger: ReactNode;
  readonly children: ReactNode;
}

export function DropdownMenu({ trigger, children }: DropdownMenuProps) {
  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger asChild>{trigger}</DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content asChild align="end" sideOffset={4}>
          <ul className="menu z-50 min-w-48 rounded-box border border-primary bg-base-100 p-1 text-base outline-none">
            {children}
          </ul>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}

export function DropdownMenuLabel({ children }: { readonly children: ReactNode }) {
  return (
    <li role="none">
      <DropdownMenuPrimitive.Label className="pointer-events-none max-w-60 truncate text-sm text-secondary">
        {children}
      </DropdownMenuPrimitive.Label>
    </li>
  );
}

export function DropdownMenuItem(props: ComponentProps<typeof DropdownMenuPrimitive.Item>) {
  return (
    <li role="none">
      <DropdownMenuPrimitive.Item
        {...props}
        className={cn('min-h-10 content-center pointer-coarse:min-h-12', props.className)}
      />
    </li>
  );
}
