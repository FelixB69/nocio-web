import { z } from 'zod';

export const invitationSchema = z.object({
  invitationCode: z.string().trim().pipe(z.uuid("Ce code n'est pas valide : copiez-le en entier.")),
});

export type InvitationValues = z.infer<typeof invitationSchema>;
