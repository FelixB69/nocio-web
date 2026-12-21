'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Dialog, DialogCloseButton } from '@/components/ui/dialog';
import type { Board, Category } from '@/lib/api/types';
import { useCategoryActions } from '../hooks/use-category-actions';
import { CategoryForm, keepDialogOpenOnEscape } from './category-form';
import { CategoryDot } from './category-label';

interface CategoryManagerProps {
  readonly open: boolean;
  readonly categories: Category[];
  readonly board: Board;
  readonly onClose: () => void;
}

export function CategoryManager({ open, onClose, ...content }: CategoryManagerProps) {
  return (
    // Not modal: the "Annuler" of a toast must stay reachable, by keyboard too.
    <Dialog
      open={open}
      modal={false}
      title="Catégories"
      description="Supprimer une catégorie conserve ses tickets, qui restent sans catégorie."
      onClose={onClose}
      onEscapeKeyDown={keepDialogOpenOnEscape}
      onInteractOutside={(event) => {
        const target = event.target as Element | null;
        if (target?.closest('[data-sonner-toaster]')) event.preventDefault();
      }}
    >
      <CategoryManagerContent {...content} />
      <DialogCloseButton />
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
      {categories.length === 0 && editing !== NEW && (
        <p className="text-sm text-secondary">
          Aucune catégorie. Ajoutez-en pour regrouper vos tickets : lieu, traiteur, invités…
        </p>
      )}

      <ul className="flex flex-col text-sm empty:hidden">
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
              <span className="text-secondary tabular-nums">
                {ticketCount} {ticketCount > 1 ? 'tickets' : 'ticket'}
              </span>
              <span className="flex gap-1">
                <button
                  id={editButtonId(category.id)}
                  type="button"
                  className="btn btn-square btn-ghost btn-sm pointer-coarse:size-10"
                  aria-label={`Modifier « ${category.name} »`}
                  onClick={() => setEditing(category.id)}
                >
                  <Pencil className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  className="btn btn-square btn-ghost btn-error btn-sm pointer-coarse:size-10"
                  aria-label={`Supprimer « ${category.name} »`}
                  onClick={() => {
                    actions.remove(category, ticketCount);
                    stopEditing();
                  }}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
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
        <button
          ref={addButtonRef}
          type="button"
          className="btn self-start btn-soft"
          onClick={() => setEditing(NEW)}
        >
          Ajouter une catégorie
        </button>
      )}
    </>
  );
}

const editButtonId = (categoryId: string) => `edit-category-${categoryId}`;
