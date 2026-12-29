import type { Category } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { CATEGORY_COLORS } from '../lib/category-colors';

export function CategoryLabel({ category }: { category: Category }) {
  return (
    <span className="flex max-w-full items-center gap-2 text-sm text-secondary">
      <CategoryDot category={category} />
      <span className="truncate">{category.name}</span>
    </span>
  );
}

export function CategoryDot({ category }: { category: Category }) {
  return (
    <span
      aria-hidden
      className={cn('size-2.5 shrink-0 rounded-full', CATEGORY_COLORS[category.color].swatch)}
    />
  );
}
