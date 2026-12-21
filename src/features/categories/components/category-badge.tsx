import type { Category } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { CATEGORY_COLORS } from '../lib/category-colors';

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full rounded-md px-2 py-0.5 text-xs font-medium',
        CATEGORY_COLORS[category.color].badge,
      )}
    >
      <span className="truncate">{category.name}</span>
    </span>
  );
}
