'use client';

import { useId, useRef, useState } from 'react';
import { FormField } from '@/components/form-field';
import { Dialog, DialogCloseButton } from '@/components/ui/dialog';
import { useWedding } from '../hooks/use-wedding';

interface InvitationDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function InvitationDialog(props: InvitationDialogProps) {
  return (
    <Dialog
      {...props}
      title="Inviter l’autre personne"
      description="Elle crée son compte, puis saisit ce code pour rejoindre votre mariage."
    >
      <InvitationCode />
      <DialogCloseButton />
    </Dialog>
  );
}

function InvitationCode() {
  const id = useId();
  const { data: wedding, isError, isFetching, refetch } = useWedding();
  const inputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);

  if (isError && !wedding) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 text-sm">
        <p>Le code n&apos;a pas pu être chargé.</p>
        <button
          type="button"
          className="btn btn-neutral"
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          Réessayer
        </button>
      </div>
    );
  }

  const copy = async () => {
    inputRef.current?.select();
    try {
      await navigator.clipboard.writeText(wedding!.invitationCode);
      setCopied(true);
    } catch {
      // The code stays selected, ready to be copied by hand.
    }
  };

  return (
    <FormField id={id} label="Code d’invitation">
      <div className="flex flex-col gap-3">
        <input
          ref={inputRef}
          id={id}
          className="input w-full"
          readOnly
          value={wedding?.invitationCode ?? ''}
          placeholder="Chargement…"
        />
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!wedding}>
          {copied ? 'Code copié' : 'Copier le code'}
        </button>
      </div>
    </FormField>
  );
}
