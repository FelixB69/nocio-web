'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { fieldControlProps, FormField } from '@/components/form-field';
import type { Category, CategoryColor } from '@/lib/api/types';
import { ApiError, UNKNOWN_ERROR } from '@/lib/api/unwrap';
import { cn } from '@/lib/utils';
import { firstUnusedColor } from '../lib/categories';
import { CATEGORY_COLORS } from '../lib/category-colors';
import { createCategoryFormSchema, type CategoryFormValues } from '../schemas/category-form.schema';

/** Radix listens on the document before React does: the form cannot stop Escape by itself. */
export function keepDialogOpenOnEscape(event: KeyboardEvent): void {
  const target = event.target as Element | null;
  if (target?.closest('[data-category-form]')) event.preventDefault();
}

interface CategoryFormProps {
  readonly categories: Category[];
  readonly category?: Category;
  readonly onSubmit: (values: CategoryFormValues) => Promise<void> | void;
  readonly onCancel: () => void;
}

export function CategoryForm({ categories, category, onSubmit, onCancel }: CategoryFormProps) {
  const id = useId();
  const { register, handleSubmit, control, setError, formState } = useForm<CategoryFormValues>({
    resolver: zodResolver(
      createCategoryFormSchema(categories.filter((other) => other.id !== category?.id)),
    ),
    defaultValues: {
      name: category?.name ?? '',
      color: category?.color ?? firstUnusedColor(categories),
    },
  });
  const selected = useWatch({ control, name: 'color' });
  const error = formState.errors.name?.message;

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (cause) {
      const message = cause instanceof ApiError ? cause.message : UNKNOWN_ERROR;
      setError('name', { message }, { shouldFocus: true });
    }
  });

  return (
    <form
      onSubmit={submit}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onCancel();
      }}
      data-category-form
      noValidate
      aria-label={category ? `Modifier « ${category.name} »` : 'Nouvelle catégorie'}
      className="flex flex-col gap-4 rounded-box bg-neutral p-4"
    >
      <FormField id={`${id}-name`} label="Nom de la catégorie" error={error}>
        <input
          {...fieldControlProps(`${id}-name`, error)}
          className="input w-full"
          autoFocus
          autoComplete="off"
          placeholder="Photographe"
          {...register('name')}
        />
      </FormField>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">
          Couleur{' '}
          <span className="font-normal text-secondary">
            ({CATEGORY_COLORS[selected].label.toLowerCase()})
          </span>
        </legend>
        <div className="flex flex-wrap gap-2 pointer-coarse:-mx-2 pointer-coarse:gap-0">
          {(Object.keys(CATEGORY_COLORS) as CategoryColor[]).map((color) => (
            <label
              key={color}
              title={CATEGORY_COLORS[color].label}
              className="flex cursor-pointer items-center justify-center pointer-coarse:size-12"
            >
              <input type="radio" value={color} className="peer sr-only" {...register('color')} />
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-full outline-offset-2 outline-primary peer-focus-visible:outline-2',
                  CATEGORY_COLORS[color].swatch,
                )}
              >
                {selected === color && <Check className="size-4" strokeWidth={3} aria-hidden />}
              </span>
              <span className="sr-only">{CATEGORY_COLORS[color].label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Annuler
        </button>
        <button
          type="submit"
          className="btn border-transparent bg-base-100"
          disabled={formState.isSubmitting}
        >
          {category ? 'Enregistrer' : 'Ajouter la catégorie'}
        </button>
      </div>
    </form>
  );
}
