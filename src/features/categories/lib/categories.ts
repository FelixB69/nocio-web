import type { BoardOperation } from '@/features/board/lib/pending-operations';
import type { Category, CategoryColor } from '@/lib/api/types';
import { CATEGORY_COLORS } from './category-colors';

export const sortByName = (categories: Category[]) =>
  categories.toSorted((left, right) => left.name.localeCompare(right.name, 'fr'));

export function applyToCategories(categories: Category[], operation: BoardOperation): Category[] {
  switch (operation.type) {
    case 'update-category':
      return sortByName(
        categories.map((category) =>
          category.id === operation.id ? { ...category, ...operation.input } : category,
        ),
      );
    case 'delete-category':
      return categories.filter(({ id }) => id !== operation.id);
    default:
      return categories;
  }
}

export const sameName = (left: string, right: string) =>
  left.trim().toLowerCase() === right.trim().toLowerCase();

export function firstUnusedColor(categories: Category[]): CategoryColor {
  const palette = Object.keys(CATEGORY_COLORS) as CategoryColor[];
  const used = new Set(categories.map(({ color }) => color));
  return palette.find((color) => !used.has(color)) ?? 'GRAY';
}
