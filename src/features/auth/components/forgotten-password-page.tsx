'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { CenteredPage } from '@/components/centered-page';
import { fieldControlProps, FormField } from '@/components/form-field';
import { useRequestPasswordReset } from '../hooks/use-request-password-reset';
import {
  forgottenPasswordSchema,
  type ForgottenPasswordValues,
} from '../schemas/credentials.schema';

export function ForgottenPasswordPage() {
  const id = useId();
  const request = useRequestPasswordReset();
  const { register, handleSubmit, formState } = useForm<ForgottenPasswordValues>({
    resolver: zodResolver(forgottenPasswordSchema),
    defaultValues: { email: '' },
  });
  const emailError = formState.errors.email?.message ?? request.error?.message;

  return (
    <CenteredPage title="Mot de passe oublié">
      {request.isSuccess ? (
        <div role="status" className="flex flex-col gap-4">
          <p className="rounded-box bg-success px-4 py-3">
            Si un compte existe pour{' '}
            <span className="font-semibold wrap-break-word">{request.variables}</span>, un email
            vient de lui être envoyé. Ouvrez-le, puis suivez le lien.
          </p>
          <p className="text-sm text-secondary">
            Rien reçu ? Regardez dans les courriers indésirables et vérifiez l&apos;adresse.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(({ email }) => request.mutate(email))}
          noValidate
          className="flex flex-col gap-4"
        >
          <p className="text-secondary">
            Indiquez l&apos;email de votre compte pour recevoir un lien et choisir un nouveau mot de
            passe.
          </p>
          <FormField id={`${id}-email`} label="Email" error={emailError}>
            <input
              {...fieldControlProps(`${id}-email`, emailError)}
              type="email"
              className="input w-full"
              autoComplete="email"
              {...register('email', { onChange: () => request.reset() })}
            />
          </FormField>
          <button type="submit" className="btn mt-2 btn-primary" disabled={request.isPending}>
            Recevoir un lien
          </button>
        </form>
      )}
      <p className="text-sm">
        <Link href="/connexion" className="link font-semibold link-primary">
          Retour à la connexion
        </Link>
      </p>
    </CenteredPage>
  );
}
