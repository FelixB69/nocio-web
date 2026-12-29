import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { tableKeys } from '@/features/tables/hooks/table-keys';
import { useTables } from '@/features/tables/hooks/use-tables';
import { describeDepartures } from '@/features/tables/lib/seating-plan';
import { api } from '@/lib/api/client';
import type { CreateGuestGroupInput, GuestGroup, UpdateGuestGroupInput } from '@/lib/api/types';
import { unwrap } from '@/lib/api/unwrap';
import { deleteWithUndo } from '@/lib/delete-with-undo';
import { writeScope } from '@/lib/write-scope';
import { guestDeletions, sendGuestGroupDeletion } from '../lib/guest-deletions';
import { applyAnswers, type GroupAnswers } from '../lib/guests';
import { guestKeys } from './guest-keys';

export function useGuestActions() {
  const queryClient = useQueryClient();
  const { tables = [] } = useTables();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: guestKeys.all }),
      queryClient.invalidateQueries({ queryKey: tableKeys.all }),
    ]);
  const changeList = async (change: (groups: GuestGroup[]) => GuestGroup[]) => {
    await queryClient.cancelQueries({ queryKey: guestKeys.all });
    queryClient.setQueryData<GuestGroup[]>(guestKeys.all, (groups) => groups && change(groups));
  };

  const announceFreedSeats = ({ groupId, answers }: GroupAnswers) => {
    const declined = new Set(
      answers.filter(({ status }) => status === 'DECLINED').map(({ guestId }) => guestId),
    );
    const guests = queryClient
      .getQueryData<GuestGroup[]>(guestKeys.all)
      ?.find(({ id }) => id === groupId)
      ?.guests.filter(({ id }) => declined.has(id));
    describeDepartures(tables, guests ?? []).forEach((description) =>
      toast('Place libérée', { description }),
    );
  };

  const create = useMutation({
    scope: writeScope,
    mutationFn: (body: CreateGuestGroupInput) => unwrap(api.POST('/guest-groups', { body })),
    onSuccess: refresh,
  });

  const update = useMutation({
    scope: writeScope,
    mutationFn: ({ id, changes }: { id: string; changes: UpdateGuestGroupInput }) =>
      unwrap(api.PATCH('/guest-groups/{id}', { params: { path: { id } }, body: changes })),
    onSuccess: refresh,
  });

  const answer = useMutation({
    mutationKey: guestKeys.answers,
    scope: writeScope,
    mutationFn: ({ groupId, answers }: GroupAnswers) =>
      unwrap(
        api.PATCH('/guest-groups/{id}/answers', {
          params: { path: { id: groupId } },
          body: { answers },
        }),
      ),
    onSuccess: (_, answers) => {
      announceFreedSeats(answers);
      return changeList((groups) => applyAnswers(groups, answers));
    },
    onError: (error) =>
      toast.error("La réponse n'a pas été enregistrée", { description: error.message }),
    onSettled: () => {
      const isLast = queryClient.isMutating({ mutationKey: guestKeys.answers }) === 1;
      if (isLast) void refresh();
    },
  });

  const deletion = useMutation({
    scope: writeScope,
    mutationFn: sendGuestGroupDeletion,
    onSuccess: (_, id) => changeList((groups) => groups.filter((group) => group.id !== id)),
    onError: (error) =>
      toast.error("Les invités n'ont pas été supprimés", { description: error.message }),
    onSettled: (_data, _error, id) => {
      guestDeletions.settle(id);
      void refresh();
    },
  });

  const remove = ({ id, name, guests }: GuestGroup) =>
    deleteWithUndo({
      deletions: guestDeletions,
      id,
      message: guests.length > 1 ? 'Invités supprimés' : 'Invité supprimé',
      description: name,
      send: () => deletion.mutate(id),
    });

  return {
    create: create.mutateAsync,
    update: update.mutateAsync,
    answer: answer.mutate,
    remove,
  };
}
