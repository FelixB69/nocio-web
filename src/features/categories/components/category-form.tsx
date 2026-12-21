'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { fieldControlProps, FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Category, CategoryColor } from '@/lib/api/types';
import { ApiError } from '@/lib/api/unwrap';
import { cn } from '@/lib/utils';
import { firstUnusedColor } from '../lib/categories';
import { CATEGORY_COLORS } from '../lib/category-colors';
import { createCategoryFormSchema, type CategoryFormValues } from '../schemas/category-form.schema';

/**
 * For `onEscapeKeyDown` of the dialog around the form: Escape then closes the form only. Radix
 * listens on the document before React does, so the form cannot stop the event itself.
 */
export function keepDialogOpenOnEscape(event: KeyboardEvent): void {
  const target = event.target as Element | null;
  if (target?.closest('[data-category-form]')) event.preventDefault();
}

interface CategoryFormProps {
  readonly categories: Category[];
  /** Undefined to create one. */
  readonly category?: Category;
  /** A rejected promise shows its error in the form. */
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
      const message = cause instanceof ApiError ? cause.message : 'Une erreur est survenue.';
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
      className="flex flex-col gap-4 rounded-lg border p-3"
    >
      <FormField id={`${id}-name`} label="Nom de la catégorie" error={error}>
        <Input
          {...fieldControlProps(`${id}-name`, error)}
          autoFocus
          autoComplete="off"
          placeholder="Photographe"
          {...register('name')}
        />
      </FormField>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">
          Couleur{' '}
          <span className="font-normal text-muted-foreground">
            ({CATEGORY_COLORS[selected].label.toLowerCase()})
          </span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CATEGORY_COLORS) as CategoryColor[]).map((color) => (
            <label key={color} title={CATEGORY_COLORS[color].label} className="cursor-pointer">
              <input type="radio" value={color} className="peer sr-only" {...register('color')} />
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-full ring-offset-2 peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring',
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
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" disabled={formState.isSubmitting}>
          {category ? 'Enregistrer' : 'Ajouter la catégorie'}
        </Button>
      </div>
    </form>
  );
}
