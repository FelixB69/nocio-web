'use client';

import { FilterButton } from '@/components/filter-button';
import type { Category } from '@/lib/api/types';
import { CategoryDot } from './category-label';

interface CategoryFilterProps {
  readonly categories: Category[];
  readonly active: Category | null;
  readonly onChange: (categoryId: string | null) => void;
}

export function CategoryFilter({ categories, active, onChange }: CategoryFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filtrer par catégorie"
      className="flex gap-2 sm:min-w-0 sm:flex-wrap"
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
