'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { CenteredPage } from '@/components/centered-page';
import { fieldControlProps, FormField } from '@/components/form-field';
import { useResetPassword } from '../hooks/use-reset-password';
import { newPasswordSchema, type NewPasswordValues } from '../schemas/credentials.schema';

export function NewPasswordPage() {
  const token = useSearchParams().get('token');

  return (
    <CenteredPage title="Nouveau mot de passe">
      {token === null ? (
        <p role="alert">Ce lien a expiré ou n&apos;est pas valable.</p>
      ) : (
        <NewPasswordForm token={token} />
      )}
      <p className="text-sm">
        <Link href="/mot-de-passe-oublie" className="link font-semibold link-primary">
          Recevoir un nouveau lien
        </Link>
      </p>
    </CenteredPage>
  );
}

function NewPasswordForm({ token }: { readonly token: string }) {
  const id = useId();
  const resetPassword = useResetPassword(token);
  const { register, handleSubmit, formState } = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: '' },
  });
  const passwordError = formState.errors.password?.message ?? resetPassword.error?.message;

  return (
    <form
      method="post"
      onSubmit={handleSubmit(({ password }) => resetPassword.mutate(password))}
      noValidate
      className="flex flex-col gap-4"
    >
      <FormField
        id={`${id}-password`}
        label="Mot de passe"
        hint="(8 caractères minimum)"
        error={passwordError}
      >
        <input
          {...fieldControlProps(`${id}-password`, passwordError)}
          type="password"
          className="input w-full"
          autoComplete="new-password"
          {...register('password', { onChange: () => resetPassword.reset() })}
        />
      </FormField>
      <button type="submit" className="btn mt-2 btn-primary" disabled={resetPassword.isPending}>
        Changer mon mot de passe
      </button>
    </form>
  );
}
