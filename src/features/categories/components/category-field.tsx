'use client';

import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Category } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { useCategories } from '../hooks/use-categories';
import { useCategoryActions } from '../hooks/use-category-actions';
import { CATEGORY_COLORS } from '../lib/category-colors';
import { CategoryForm } from './category-form';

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
  const triggerRef = useRef<HTMLButtonElement>(null);

  const stopCreating = () => {
    setCreating(false);
    setTimeout(() => triggerRef.current?.focus());
  };

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        Catégorie <span className="font-normal text-muted-foreground">(facultative)</span>
      </Label>
      <div className="flex flex-wrap gap-2">
        <Select
          value={value?.id ?? NONE}
          onValueChange={(next) =>
            onChange(categories.find((category) => category.id === next) ?? null)
          }
        >
          <SelectTrigger ref={triggerRef} id={id} className="min-w-48 flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value={NONE}>Sans catégorie</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                <CategoryDot category={category} />
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!creating && (
          <Button type="button" variant="outline" onClick={() => setCreating(true)}>
            <Plus aria-hidden />
            Nouvelle catégorie
          </Button>
        )}
      </div>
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

export function CategoryDot({ category }: { category: Category }) {
  return (
    <span
      aria-hidden
      className={cn('size-2.5 shrink-0 rounded-full', CATEGORY_COLORS[category.color].swatch)}
    />
  );
}
