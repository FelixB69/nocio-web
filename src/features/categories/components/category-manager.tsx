'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Board, Category } from '@/lib/api/types';
import { useCategoryActions } from '../hooks/use-category-actions';
import { CategoryDot } from './category-field';
import { CategoryForm, keepDialogOpenOnEscape } from './category-form';

interface CategoryManagerProps {
  readonly open: boolean;
  readonly categories: Category[];
  readonly board: Board;
  readonly onClose: () => void;
}

export function CategoryManager({ open, onClose, ...content }: CategoryManagerProps) {
  return (
    // Not modal: the "Annuler" of a toast must stay reachable, by keyboard too.
    <Dialog open={open} modal={false} onOpenChange={(next) => !next && onClose()}>
      {open && <div aria-hidden className="fixed inset-0 z-40 bg-black/10 backdrop-blur-xs" />}
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
        onEscapeKeyDown={keepDialogOpenOnEscape}
        onInteractOutside={(event) => {
          const target = event.target as Element | null;
          if (target?.closest('[data-sonner-toaster]')) event.preventDefault();
        }}
      >
        <CategoryManagerContent {...content} />
      </DialogContent>
    </Dialog>
  );
}

/** The id of the category being edited, or "new". */
type Editing = string | null;
const NEW = 'new';

function CategoryManagerContent({
  categories,
  board,
}: Pick<CategoryManagerProps, 'categories' | 'board'>) {
  const actions = useCategoryActions();
  const [editing, setEditing] = useState<Editing>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  /** The form that had the focus is gone. */
  const stopEditing = (categoryId?: string) => {
    setEditing(null);
    setTimeout(() =>
      (categoryId
        ? document.getElementById(editButtonId(categoryId))
        : addButtonRef.current
      )?.focus(),
    );
  };

  const countTickets = (id: string) =>
    board.columns.flatMap(({ tickets }) => tickets).filter(({ category }) => category?.id === id)
      .length;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Catégories</DialogTitle>
        <DialogDescription>
          Supprimer une catégorie conserve ses tickets, qui restent sans catégorie.
        </DialogDescription>
      </DialogHeader>

      {categories.length === 0 && editing !== NEW && (
        <p className="rounded-lg border border-dashed border-input px-4 py-6 text-center text-muted-foreground">
          Aucune catégorie. Ajoutez-en pour regrouper vos tickets : lieu, traiteur, invités…
        </p>
      )}

      <ul className="flex flex-col">
        {categories.map((category) => {
          if (editing === category.id) {
            return (
              <li key={category.id} className="py-2">
                <CategoryForm
                  categories={categories}
                  category={category}
                  onCancel={() => stopEditing(category.id)}
                  onSubmit={(values) => {
                    actions.update(category, values);
                    stopEditing(category.id);
                  }}
                />
              </li>
            );
          }
          const ticketCount = countTickets(category.id);
          return (
            <li key={category.id} className="flex items-center gap-3 border-b py-2 last:border-b-0">
              <CategoryDot category={category} />
              <span className="min-w-0 flex-1 wrap-anywhere">{category.name}</span>
              <span className="text-muted-foreground tabular-nums">
                {ticketCount} {ticketCount > 1 ? 'tickets' : 'ticket'}
              </span>
              <span className="flex gap-1">
                <Button
                  id={editButtonId(category.id)}
                  variant="ghost"
                  size="icon-sm"
                  className="pointer-coarse:size-9"
                  aria-label={`Modifier « ${category.name} »`}
                  onClick={() => setEditing(category.id)}
                >
                  <Pencil aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-destructive hover:text-destructive pointer-coarse:size-9"
                  aria-label={`Supprimer « ${category.name} »`}
                  onClick={() => {
                    actions.remove(category, ticketCount);
                    stopEditing();
                  }}
                >
                  <Trash2 aria-hidden />
                </Button>
              </span>
            </li>
          );
        })}
      </ul>

      {editing === NEW ? (
        <CategoryForm
          categories={categories}
          onCancel={() => stopEditing()}
          onSubmit={async (values) => {
            await actions.create(values);
            stopEditing();
          }}
        />
      ) : (
        <Button ref={addButtonRef} variant="outline" onClick={() => setEditing(NEW)}>
          <Plus aria-hidden />
          Ajouter une catégorie
        </Button>
      )}
    </>
  );
}

const editButtonId = (categoryId: string) => `edit-category-${categoryId}`;
