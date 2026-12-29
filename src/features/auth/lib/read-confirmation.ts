interface Confirmation {
  readonly failed: boolean;
  readonly message: string;
}

export function readConfirmation(
  params: Pick<URLSearchParams, 'get' | 'has'>,
): Confirmation | null {
  if (!params.has('confirmation')) return null;

  const error = params.get('error');
  if (error === null) {
    return { failed: false, message: 'Votre email est confirmé. Vous pouvez vous connecter.' };
  }
  const reason = error === 'TOKEN_EXPIRED' ? 'Ce lien a expiré.' : "Ce lien n'est pas valable.";
  return { failed: true, message: `${reason} Connectez-vous pour en recevoir un nouveau.` };
}
