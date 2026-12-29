'use client';

import { CenteredPage } from '@/components/centered-page';
import { useResendConfirmation } from '../hooks/use-resend-confirmation';

interface UnconfirmedEmailProps {
  readonly email: string;
  readonly onBack: () => void;
}

export function UnconfirmedEmail({ email, onBack }: UnconfirmedEmailProps) {
  const { resend, isPending } = useResendConfirmation(email);

  return (
    <CenteredPage title="Confirmez votre email">
      <div role="status" className="flex flex-col gap-4">
        <p className="rounded-box bg-success px-4 py-3">
          Un email vient d&apos;être envoyé à{' '}
          <span className="font-semibold wrap-break-word">{email}</span>. Ouvrez-le, puis suivez le
          lien.
        </p>
        <p className="text-sm text-secondary">
          Rien reçu ? Regardez dans les courriers indésirables et vérifiez l&apos;adresse.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-neutral" onClick={resend} disabled={isPending}>
          Renvoyer l&apos;email
        </button>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          Retour
        </button>
      </div>
    </CenteredPage>
  );
}
