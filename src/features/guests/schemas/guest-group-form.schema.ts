import { z } from 'zod';

export const GUEST_GROUP_NAME_MAX_LENGTH = 80;
export const GUEST_NAME_MAX_LENGTH = 80;
export const GUEST_GROUP_MAX_SIZE = 20;

export const guestGroupFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Donnez un nom à ce groupe.')
    .max(GUEST_GROUP_NAME_MAX_LENGTH, `${GUEST_GROUP_NAME_MAX_LENGTH} caractères maximum.`),
  guests: z
    .array(
      z.object({
        guestId: z.string().optional(),
        name: z
          .string()
          .trim()
          .min(1, 'Donnez un nom à cette personne.')
          .max(GUEST_NAME_MAX_LENGTH, `${GUEST_NAME_MAX_LENGTH} caractères maximum.`),
      }),
    )
    .min(1)
    .max(GUEST_GROUP_MAX_SIZE),
});

export type GuestGroupFormValues = z.infer<typeof guestGroupFormSchema>;
