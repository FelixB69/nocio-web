'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { CenteredPage } from '@/components/centered-page';
import { fieldControlProps, FormField } from '@/components/form-field';
import { useSignOut } from '@/features/auth/hooks/use-sign-out';
import { useWeddingActions } from '../hooks/use-wedding-actions';
import { invitationSchema, type InvitationValues } from '../schemas/invitation.schema';

export function WeddingSetup({ name }: { readonly name: string }) {
  const id = useId();
  const { create, join } = useWeddingActions();
  const { signOut, isPending: signingOut } = useSignOut();
  const { register, handleSubmit, formState } = useForm<InvitationValues>({
    resolver: zodResolver(invitationSchema),
    defaultValues: { invitationCode: '' },
  });
  const codeError = formState.errors.invitationCode?.message ?? join.error?.message;
  const busy = create.isPending || join.isPending || signingOut;

  const createWedding = () =>
    create.mutate(undefined, {
      onError: (error) =>
        toast.error("Le mariage n'a pas été créé", { description: error.message }),
    });

  return (
    <CenteredPage title="Bienvenue" firstName={name}>
      <section className="flex flex-col gap-4">
        <p className="text-secondary">
          Créez votre mariage, puis invitez l&apos;autre personne depuis le menu de votre compte.
        </p>
        <button type="button" className="btn btn-primary" onClick={createWedding} disabled={busy}>
          Créer notre mariage
        </button>
      </section>

      <form
        onSubmit={handleSubmit(({ invitationCode }) => join.mutate(invitationCode))}
        noValidate
        className="flex flex-col gap-4 border-t pt-8"
      >
        <FormField
          id={`${id}-code`}
          label="Vous avez reçu un code d’invitation ?"
          error={codeError}
        >
          <input
            {...fieldControlProps(`${id}-code`, codeError)}
            className="input w-full"
            autoComplete="off"
            spellCheck={false}
            {...register('invitationCode', { onChange: () => join.reset() })}
          />
        </FormField>
        <button type="submit" className="btn btn-neutral" disabled={busy}>
          Rejoindre le mariage
        </button>
      </form>

      <button
        type="button"
        className="btn -ml-5.5 self-start btn-ghost"
        onClick={signOut}
        disabled={busy}
      >
        Se déconnecter
      </button>
    </CenteredPage>
  );
}
