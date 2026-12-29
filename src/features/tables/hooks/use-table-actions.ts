import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api/client';
import type { CreateTableInput, Table, UpdateTableInput } from '@/lib/api/types';
import { unwrap } from '@/lib/api/unwrap';
import { deleteWithUndo } from '@/lib/delete-with-undo';
import { writeScope } from '@/lib/write-scope';
import { sendTableDeletion, tableDeletions } from '../lib/table-deletions';
import { tableKeys } from './table-keys';

interface TableUpdate {
  readonly id: string;
  readonly changes: UpdateTableInput;
}

interface GuestsAtTable {
  readonly tableId: string;
  readonly guestIds: string[];
}

interface GuestAtTable {
  readonly tableId: string;
  readonly guestId: string;
}

export function useTableActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: tableKeys.all });

  const releaseCoupleTable = () => {
    const deleted = tableDeletions.getSnapshot();
    queryClient
      .getQueryData<Table[]>(tableKeys.all)
      ?.filter(({ id, isCoupleTable }) => isCoupleTable && deleted.has(id))
      .forEach(({ id }) => tableDeletions.sendNow(id));
  };

  const create = useMutation({
    scope: writeScope,
    mutationFn: (body: CreateTableInput) => unwrap(api.POST('/tables', { body })),
    onSuccess: refresh,
  });

  const update = useMutation({
    scope: writeScope,
    mutationFn: ({ id, changes }: TableUpdate) =>
      unwrap(api.PATCH('/tables/{id}', { params: { path: { id } }, body: changes })),
    onSuccess: refresh,
  });

  const seat = useMutation({
    scope: writeScope,
    mutationFn: ({ tableId, guestIds }: GuestsAtTable) =>
      unwrap(
        api.POST('/tables/{id}/guests', {
          params: { path: { id: tableId } },
          body: { guestIds },
        }),
      ),
    onSettled: refresh,
  });

  const removeGuest = useMutation({
    scope: writeScope,
    mutationFn: ({ tableId, guestId }: GuestAtTable) =>
      unwrap(
        api.DELETE('/tables/{id}/guests/{guestId}', {
          params: { path: { id: tableId, guestId } },
        }),
      ),
    onError: (error) => toast.error("La place n'a pas été libérée", { description: error.message }),
    onSettled: refresh,
  });

  const deletion = useMutation({
    scope: writeScope,
    mutationFn: sendTableDeletion,
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: tableKeys.all });
      queryClient.setQueryData<Table[]>(tableKeys.all, (tables) =>
        tables?.filter((table) => table.id !== id),
      );
    },
    onError: (error) =>
      toast.error("La table n'a pas été supprimée", { description: error.message }),
    onSettled: (_data, _error, id) => {
      tableDeletions.settle(id);
      void refresh();
    },
  });

  return {
    create: (input: CreateTableInput) => {
      if (input.isCoupleTable) releaseCoupleTable();
      return create.mutateAsync(input);
    },
    update: (tableUpdate: TableUpdate) => {
      if (tableUpdate.changes.isCoupleTable) releaseCoupleTable();
      return update.mutateAsync(tableUpdate);
    },
    seat: seat.mutateAsync,
    moveGuest: ({ tableId, guestId }: GuestAtTable, onMoved: () => void) =>
      seat.mutateAsync({ tableId, guestIds: [guestId] }).then(onMoved, (error: Error) => {
        toast.error("La personne n'a pas changé de table", { description: error.message });
      }),
    removeGuest: removeGuest.mutate,
    remove: ({ id, name }: Pick<Table, 'id' | 'name'>) =>
      deleteWithUndo({
        deletions: tableDeletions,
        id,
        message: 'Table supprimée',
        description: name,
        send: () => deletion.mutate(id),
      }),
  };
}
