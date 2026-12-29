'use client';

import { Select as SelectPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode, Ref } from 'react';

interface SelectProps {
  readonly ref?: Ref<HTMLButtonElement>;
  readonly id: string;
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly children: ReactNode;
}

/** Radix rather than a native `<select>`: Escape on its open list could also close a dialog. */
export function Select({ ref, id, value, onValueChange, children }: SelectProps) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger ref={ref} id={id} className="select min-w-48 flex-1">
        <SelectPrimitive.Value />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className="z-1000 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) overflow-hidden rounded-box border border-primary bg-base-100"
        >
          <SelectPrimitive.Viewport asChild>
            <ul className="menu w-full flex-nowrap p-1 text-base">{children}</ul>
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

export function SelectItem({ children, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <li role="none">
      <SelectPrimitive.Item
        className="min-h-10 content-center outline-none data-highlighted:bg-base-content/10 data-[state=checked]:font-semibold pointer-coarse:min-h-12"
        {...props}
      >
        <SelectPrimitive.ItemText asChild>
          <span className="flex min-w-0 items-center gap-2">{children}</span>
        </SelectPrimitive.ItemText>
      </SelectPrimitive.Item>
    </li>
  );
}
