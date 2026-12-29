import { describe, expect, it } from 'vitest';
import { readConfirmation } from '../read-confirmation';

const read = (query: string) => readConfirmation(new URLSearchParams(query));

describe('readConfirmation', () => {
  it('should say nothing, given an ordinary visit', () => {
    expect(read('')).toBeNull();
  });

  it('should say that the email is confirmed, given a valid link', () => {
    expect(read('confirmation=1')).toEqual({
      failed: false,
      message: 'Votre email est confirmé. Vous pouvez vous connecter.',
    });
  });

  it('should explain how to get a new link, given an expired one', () => {
    expect(read('confirmation=1&error=TOKEN_EXPIRED')).toEqual({
      failed: true,
      message: 'Ce lien a expiré. Connectez-vous pour en recevoir un nouveau.',
    });
  });

  it('should explain how to get a new link, given an invalid one', () => {
    expect(read('confirmation=1&error=INVALID_TOKEN')).toEqual({
      failed: true,
      message: "Ce lien n'est pas valable. Connectez-vous pour en recevoir un nouveau.",
    });
  });
});
