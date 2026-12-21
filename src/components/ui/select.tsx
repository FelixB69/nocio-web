'use client';

import { Select as SelectPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode, Ref } from 'react';

interface SelectProps {
  readonly ref?: Ref<HTMLButtonElement>;
  readonly id: string;
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  /** Some `SelectItem`. */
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
          // Above the dialog.
          className="z-1000 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) overflow-hidden rounded-box border bg-base-100 shadow-sm"
        >
          <SelectPrimitive.Viewport asChild>
            <ul className="menu w-full flex-nowrap p-1">{children}</ul>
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
        className="outline-none data-highlighted:bg-base-content/10 data-[state=checked]:font-semibold data-[state=checked]:text-primary"
        {...props}
      >
        <SelectPrimitive.ItemText asChild>
          <span className="flex min-w-0 items-center gap-2">{children}</span>
        </SelectPrimitive.ItemText>
      </SelectPrimitive.Item>
    </li>
  );
}
