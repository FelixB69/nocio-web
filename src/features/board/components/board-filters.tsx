'use client';

import { FilterButton } from '@/components/filter-button';
import { CategoryFilter } from '@/features/categories/components/category-filter';
import type { Category } from '@/lib/api/types';

interface BoardFiltersProps {
  readonly categories: Category[];
  readonly category: Category | null;
  readonly hasLate: boolean;
  readonly lateOnly: boolean;
  readonly onCategoryChange: (categoryId: string | null) => void;
  readonly onLateOnlyChange: (lateOnly: boolean) => void;
}

export function BoardFilters({
  categories,
  category,
  hasLate,
  lateOnly,
  onCategoryChange,
  onLateOnlyChange,
}: BoardFiltersProps) {
  const showLate = hasLate || lateOnly;
  const showCategories = categories.length > 0;
  if (!showLate && !showCategories) return null;

  return (
    <div className="flex gap-2 overflow-x-auto px-6 py-1">
      {showLate && (
        <FilterButton pressed={lateOnly} onClick={() => onLateOnlyChange(!lateOnly)}>
          En retard
        </FilterButton>
      )}
      {showLate && showCategories && (
        <span aria-hidden className="mx-1 my-2 w-px shrink-0 bg-base-300" />
      )}
      {showCategories && (
        <CategoryFilter categories={categories} active={category} onChange={onCategoryChange} />
      )}
    </div>
  );
}
