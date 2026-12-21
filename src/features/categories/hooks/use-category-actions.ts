import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { boardKeys } from '@/features/board/hooks/board-keys';
import { useBoardWrite } from '@/features/board/hooks/use-board-write';
import { api } from '@/lib/api/client';
import type { Category, CreateCategoryInput } from '@/lib/api/types';
import { unwrap } from '@/lib/api/unwrap';
import { deleteWithUndo } from '@/lib/delete-with-undo';
import { sameName, sortByName } from '../lib/categories';
import { categoryDeletions } from '../lib/category-deletions';
import { categoryKeys } from './category-keys';

export function useCategoryActions() {
  const queryClient = useQueryClient();
  const write = useBoardWrite();

  /** A category that can still be restored keeps its name: delete it now to reuse the name. */
  const releaseName = useCallback(
    (name: string) => {
      const deleted = categoryDeletions.getSnapshot();
      queryClient
        .getQueryData<Category[]>(categoryKeys.all)
        ?.filter((category) => deleted.has(category.id) && sameName(category.name, name))
        .forEach(({ id }) => categoryDeletions.sendNow(id));
    },
    [queryClient],
  );

  // Not optimistic: a ticket cannot refer to the category before the API gives its id.
  const { mutateAsync } = useMutation({
    scope: boardKeys.writeScope,
    mutationFn: async (input: CreateCategoryInput): Promise<Category> => {
      const { id } = await unwrap(api.POST('/categories', { body: input }));
      return { id, ...input };
    },
    onSuccess: async (category) => {
      await queryClient.cancelQueries({ queryKey: categoryKeys.all });
      queryClient.setQueryData<Category[]>(
        categoryKeys.all,
        (categories) => categories && sortByName([...categories, category]),
      );
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });

  /** Rejects with an `ApiError` when the category is refused. */
  const create = useCallback(
    (input: CreateCategoryInput) => {
      releaseName(input.name);
      return mutateAsync(input);
    },
    [releaseName, mutateAsync],
  );

  const update = useCallback(
    (category: Category, { name, color }: CreateCategoryInput) => {
      const input = {
        ...(name !== category.name && { name }),
        ...(color !== category.color && { color }),
      };
      if (Object.keys(input).length === 0) return;
      releaseName(name);
      write({ type: 'update-category', id: category.id, input });
    },
    [releaseName, write],
  );

  const remove = useCallback(
    ({ id, name }: Category, ticketCount: number) =>
      deleteWithUndo({
        deletions: categoryDeletions,
        id,
        message: `Catégorie « ${name} » supprimée`,
        description:
          ticketCount === 0
            ? 'Aucun ticket ne l’utilisait.'
            : ticketCount === 1
              ? 'Son ticket est conservé, sans catégorie.'
              : `Ses ${ticketCount} tickets sont conservés, sans catégorie.`,
        send: () => write({ type: 'delete-category', id }),
      }),
    [write],
  );

  return useMemo(() => ({ create, update, remove }), [create, update, remove]);
}
