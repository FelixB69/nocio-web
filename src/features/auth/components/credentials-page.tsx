'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense, useEffect, useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { CenteredPage } from '@/components/centered-page';
import { fieldControlProps, FormField } from '@/components/form-field';
import { useAuthenticate, type AuthMode } from '../hooks/use-authenticate';
import { useMe } from '../hooks/use-me';
import { signInSchema, signUpSchema, type CredentialsValues } from '../schemas/credentials.schema';
import { ConfirmationNotice } from './confirmation-notice';
import { UnconfirmedEmail } from './unconfirmed-email';

const TEXTS = {
  'sign-in': {
    title: 'Se connecter',
    submit: 'Se connecter',
    question: 'Pas encore de compte ?',
    link: { href: '/inscription', label: 'Créer un compte' },
  },
  'sign-up': {
    title: 'Créer un compte',
    submit: 'Créer mon compte',
    question: 'Déjà un compte ?',
    link: { href: '/connexion', label: 'Se connecter' },
  },
} as const;

export function CredentialsPage({ mode }: { readonly mode: AuthMode }) {
  const id = useId();
  const { data: me } = useMe();
  const authenticate = useAuthenticate(mode);
  const signingUp = mode === 'sign-up';
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const { register, handleSubmit, setError, reset, resetField, formState } =
    useForm<CredentialsValues>({
      resolver: zodResolver(signingUp ? signUpSchema : signInSchema),
      defaultValues: { name: '', email: '', password: '' },
    });
  const { errors, isSubmitting } = formState;
  const texts = TEXTS[mode];

  // Next keeps the page mounted but hidden after leaving it: do not leave a password in there.
  useEffect(() => () => reset(), [reset]);

  if (me) redirect('/');
  if (unconfirmedEmail !== null) {
    return <UnconfirmedEmail email={unconfirmedEmail} onBack={() => setUnconfirmedEmail(null)} />;
  }

  const submit = handleSubmit(async (values) => {
    try {
      if ((await authenticate(values)) === 'unconfirmed-email') {
        resetField('password');
        setUnconfirmedEmail(values.email);
      }
    } catch (error) {
      setError('root', { message: (error as Error).message });
    }
  });

  return (
    <CenteredPage title={texts.title}>
      {!signingUp && (
        <Suspense>
          <ConfirmationNotice />
        </Suspense>
      )}
      {/* `post`: sent before React is ready, the form must not put the password in the URL. */}
      <form method="post" onSubmit={submit} noValidate className="flex flex-col gap-4">
        {signingUp && (
          <FormField id={`${id}-name`} label="Prénom" error={errors.name?.message}>
            <input
              {...fieldControlProps(`${id}-name`, errors.name?.message)}
              className="input w-full"
              autoComplete="given-name"
              {...register('name')}
            />
          </FormField>
        )}
        <FormField id={`${id}-email`} label="Email" error={errors.email?.message}>
          <input
            {...fieldControlProps(`${id}-email`, errors.email?.message)}
            type="email"
            className="input w-full"
            autoComplete="email"
            {...register('email')}
          />
        </FormField>
        <FormField
          id={`${id}-password`}
          label="Mot de passe"
          hint={signingUp ? '(8 caractères minimum)' : undefined}
          error={errors.password?.message}
        >
          <input
            {...fieldControlProps(`${id}-password`, errors.password?.message)}
            type="password"
            className="input w-full"
            autoComplete={signingUp ? 'new-password' : 'current-password'}
            {...register('password')}
          />
        </FormField>
        {errors.root && (
          <p role="alert" className="text-sm text-error">
            {errors.root.message}
          </p>
        )}
        <button type="submit" className="btn mt-2 btn-primary" disabled={isSubmitting}>
          {texts.submit}
        </button>
      </form>
      {!signingUp && (
        <p className="text-sm">
          <Link href="/mot-de-passe-oublie" className="link font-semibold link-primary">
            Mot de passe oublié ?
          </Link>
        </p>
      )}
      <p className="text-sm text-secondary">
        {texts.question}{' '}
        <Link href={texts.link.href} className="link font-semibold link-primary">
          {texts.link.label}
        </Link>
      </p>
    </CenteredPage>
  );
}
