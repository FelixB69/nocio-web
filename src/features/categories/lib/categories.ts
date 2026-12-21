import type { BoardOperation } from '@/features/board/lib/pending-operations';
import type { Board, Category, CategoryColor } from '@/lib/api/types';
import { CATEGORY_COLORS } from './category-colors';

/** Same order as the API. */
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

/** The tickets keep their real position: this board is for display only. */
export function filterByCategory(board: Board, categoryId: string | null): Board {
  if (categoryId === null) return board;
  return {
    ...board,
    columns: board.columns.map((column) => ({
      ...column,
      tickets: column.tickets.filter((ticket) => ticket.category?.id === categoryId),
    })),
  };
}

export const sameName = (left: string, right: string) =>
  left.trim().toLowerCase() === right.trim().toLowerCase();

/** Gray comes last: it is the least distinctive. */
export function firstUnusedColor(categories: Category[]): CategoryColor {
  const palette = Object.keys(CATEGORY_COLORS) as CategoryColor[];
  const used = new Set(categories.map(({ color }) => color));
  return palette.find((color) => !used.has(color)) ?? 'GRAY';
}
