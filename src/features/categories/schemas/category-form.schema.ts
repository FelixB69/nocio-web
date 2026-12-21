import { z } from 'zod';
import type { Category, CategoryColor } from '@/lib/api/types';
import { sameName } from '../lib/categories';
import { CATEGORY_COLORS } from '../lib/category-colors';

export const CATEGORY_NAME_MAX_LENGTH = 50;

/** `others`: the categories whose name is taken. */
export const createCategoryFormSchema = (others: Category[]) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Donnez un nom à la catégorie.')
      .max(CATEGORY_NAME_MAX_LENGTH, `${CATEGORY_NAME_MAX_LENGTH} caractères maximum.`)
      .refine((name) => !others.some((other) => sameName(other.name, name)), {
        error: 'Une catégorie porte déjà ce nom.',
      }),
    color: z.enum(Object.keys(CATEGORY_COLORS) as [CategoryColor, ...CategoryColor[]]),
  });

export type CategoryFormValues = z.infer<ReturnType<typeof createCategoryFormSchema>>;
