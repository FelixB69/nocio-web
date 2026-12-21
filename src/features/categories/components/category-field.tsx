'use client';

import { useRef, useState } from 'react';
import { FormField } from '@/components/form-field';
import { Select, SelectItem } from '@/components/ui/select';
import type { Category } from '@/lib/api/types';
import { useCategories } from '../hooks/use-categories';
import { useCategoryActions } from '../hooks/use-category-actions';
import { CategoryForm } from './category-form';
import { CategoryDot } from './category-label';

const NONE = 'none';

interface CategoryFieldProps {
  readonly id: string;
  readonly value: Category | null;
  readonly onChange: (category: Category | null) => void;
}

/** Picks a category or creates one. Contains a form: must stay outside any other form. */
export function CategoryField({ id, value, onChange }: CategoryFieldProps) {
  const { categories = [] } = useCategories();
  const { create } = useCategoryActions();
  const [creating, setCreating] = useState(false);
  const selectRef = useRef<HTMLButtonElement>(null);

  const stopCreating = () => {
    setCreating(false);
    setTimeout(() => selectRef.current?.focus());
  };

  return (
    <div className="flex flex-col gap-2">
      <FormField id={id} label="Catégorie" hint="(facultative)">
        <div className="flex flex-wrap gap-2">
          <Select
            ref={selectRef}
            id={id}
            value={value?.id ?? NONE}
            onValueChange={(next) =>
              onChange(categories.find((category) => category.id === next) ?? null)
            }
          >
            <SelectItem value={NONE}>Sans catégorie</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                <CategoryDot category={category} />
                <span className="truncate">{category.name}</span>
              </SelectItem>
            ))}
          </Select>
          {!creating && (
            <button type="button" className="btn btn-soft" onClick={() => setCreating(true)}>
              Nouvelle catégorie
            </button>
          )}
        </div>
      </FormField>
      {creating && (
        <CategoryForm
          categories={categories}
          onCancel={stopCreating}
          onSubmit={async (values) => {
            onChange(await create(values));
            stopCreating();
          }}
        />
      )}
    </div>
  );
}
