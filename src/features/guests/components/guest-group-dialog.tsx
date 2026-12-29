'use client';

import { useState } from 'react';
import { Dialog } from '@/components/ui/dialog';
import type { CreateGuestGroupInput, GuestGroup, UpdateGuestGroupInput } from '@/lib/api/types';
import { toFormValues, toGroupChanges } from '../lib/guests';
import { GuestNamesForm } from './guest-names-form';

interface GuestGroupDialogProps {
  readonly open: boolean;
  readonly group?: GuestGroup;
  readonly onClose: () => void;
  readonly onCreate: (input: CreateGuestGroupInput) => Promise<unknown>;
  readonly onUpdate: (update: { id: string; changes: UpdateGuestGroupInput }) => Promise<unknown>;
  readonly onDelete: (group: GuestGroup) => void;
}

export function GuestGroupDialog({
  open,
  group,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: GuestGroupDialogProps) {
  return (
    <Dialog
      open={open}
      title={group ? 'Modifier le groupe' : 'Ajouter des invités'}
      description="Réunissez les personnes que vous invitez ensemble : un couple, une famille…"
      onClose={onClose}
    >
      {group ? (
        <EditedGroup group={group} onClose={onClose} onUpdate={onUpdate} onDelete={onDelete} />
      ) : (
        <NewGroups onClose={onClose} onCreate={onCreate} />
      )}
    </Dialog>
  );
}

function NewGroups({ onClose, onCreate }: Pick<GuestGroupDialogProps, 'onClose' | 'onCreate'>) {
  const [added, setAdded] = useState<string[]>([]);
  const last = added.at(-1);

  return (
    <>
      <p role="status" className="-my-2 rounded-box bg-success px-4 py-3 empty:hidden">
        {last && `${last} : c'est noté. À qui le tour ?`}
      </p>
      <GuestNamesForm
        key={added.length}
        initialValues={{ name: '', guests: [{ name: '' }] }}
        submitLabel="Mettre sur la liste"
        autoFocus={added.length > 0}
        onSubmit={async ({ name, guests }) => {
          await onCreate({ name, guests: guests.map(({ name }) => ({ name })) });
          setAdded([...added, name]);
        }}
      >
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          {last ? 'Terminer' : 'Annuler'}
        </button>
      </GuestNamesForm>
    </>
  );
}

function EditedGroup({
  group,
  onClose,
  onUpdate,
  onDelete,
}: Pick<GuestGroupDialogProps, 'onClose' | 'onUpdate' | 'onDelete'> & {
  readonly group: GuestGroup;
}) {
  return (
    <GuestNamesForm
      initialValues={toFormValues(group)}
      submitLabel="Enregistrer"
      onSubmit={async (submittedValues) => {
        const changes = toGroupChanges(group, submittedValues);
        if (changes) await onUpdate({ id: group.id, changes });
        onClose();
      }}
    >
      <button
        type="button"
        className="btn mr-auto -ml-5.5 btn-ghost btn-error max-sm:-ml-2.5 max-sm:px-2.5"
        onClick={() => {
          onClose();
          onDelete(group);
        }}
      >
        Supprimer
      </button>
      <button type="button" className="btn btn-ghost max-sm:px-2.5" onClick={onClose}>
        Annuler
      </button>
    </GuestNamesForm>
  );
}
