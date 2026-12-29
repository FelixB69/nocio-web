'use client';

import type { ReactNode } from 'react';
import type { Category } from '@/lib/api/types';
import { CategoryDot } from './category-label';

interface CategoryFilterProps {
  readonly categories: Category[];
  readonly active: Category | null;
  readonly onChange: (categoryId: string | null) => void;
}

export function CategoryFilter({ categories, active, onChange }: CategoryFilterProps) {
  if (categories.length === 0) return null;
  return (
    <div
      role="group"
      aria-label="Filtrer par catégorie"
      className="flex gap-2 overflow-x-auto px-6 py-1 sm:flex-wrap"
    >
      <FilterButton pressed={active === null} onClick={() => onChange(null)}>
        Toutes
      </FilterButton>
      {categories.map((category) => (
        <FilterButton
          key={category.id}
          pressed={active?.id === category.id}
          onClick={() => onChange(active?.id === category.id ? null : category.id)}
        >
          <CategoryDot category={category} />
          {category.name}
        </FilterButton>
      ))}
    </div>
  );
}

interface FilterButtonProps {
  readonly pressed: boolean;
  readonly onClick: () => void;
  readonly children: ReactNode;
}

function FilterButton({ pressed, onClick, children }: FilterButtonProps) {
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
