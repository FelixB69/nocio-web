import type { ReactNode } from 'react';

interface FilterButtonProps {
  readonly pressed: boolean;
  readonly onClick: () => void;
  readonly children: ReactNode;
}

export function FilterButton({ pressed, onClick, children }: FilterButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className="btn font-normal btn-neutral btn-sm aria-pressed:border-transparent aria-pressed:bg-accent aria-pressed:font-semibold pointer-coarse:h-12"
    >
      {children}
    </button>
  );
}
