'use client';

import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';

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
          <ul className="menu z-50 min-w-40 rounded-box border bg-base-100 p-1 shadow-sm outline-none">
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
      <DropdownMenuPrimitive.Label className="pointer-events-none max-w-60 truncate text-xs text-secondary">
        {children}
      </DropdownMenuPrimitive.Label>
    </li>
  );
}

export function DropdownMenuItem(props: ComponentProps<typeof DropdownMenuPrimitive.Item>) {
  return (
    <li role="none">
      <DropdownMenuPrimitive.Item {...props} />
    </li>
  );
}
