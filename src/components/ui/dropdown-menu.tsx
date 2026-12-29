'use client';

import { Check } from 'lucide-react';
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
          <ul className="menu z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-48 flex-nowrap overflow-y-auto rounded-box border border-primary bg-base-100 p-1 text-base outline-none">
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

const ITEM_CLASS = 'min-h-10 content-center pointer-coarse:min-h-12';

export function DropdownMenuItem(props: ComponentProps<typeof DropdownMenuPrimitive.Item>) {
  return (
    <li role="none">
      <DropdownMenuPrimitive.Item {...props} className={cn(ITEM_CLASS, props.className)} />
    </li>
  );
}

export function DropdownMenuChoice({
  children,
  ...props
}: Pick<
  ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>,
  'children' | 'checked' | 'onSelect'
>) {
  return (
    <li role="none">
      <DropdownMenuPrimitive.CheckboxItem {...props} className={ITEM_CLASS}>
        {children}
        <DropdownMenuPrimitive.ItemIndicator className="justify-self-end">
          <Check className="size-4" aria-hidden />
        </DropdownMenuPrimitive.ItemIndicator>
      </DropdownMenuPrimitive.CheckboxItem>
    </li>
  );
}

export function DropdownMenuSeparator() {
  return (
    <DropdownMenuPrimitive.Separator asChild>
      <li className="mx-3 my-1 h-px bg-base-300 opacity-100" />
    </DropdownMenuPrimitive.Separator>
  );
}
