import { z } from 'zod';

export const TABLE_NAME_MAX_LENGTH = 20;
export const TABLE_MIN_SEATS = 2;
export const TABLE_MAX_SEATS = 20;

const SEATS_ERROR = `De ${TABLE_MIN_SEATS} à ${TABLE_MAX_SEATS} places.`;

export const tableFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Donnez un nom à la table.')
    .max(TABLE_NAME_MAX_LENGTH, `${TABLE_NAME_MAX_LENGTH} caractères maximum.`),
  seatCount: z
    .number(SEATS_ERROR)
    .int(SEATS_ERROR)
    .min(TABLE_MIN_SEATS, SEATS_ERROR)
    .max(TABLE_MAX_SEATS, SEATS_ERROR),
  isCoupleTable: z.boolean(),
});

export type TableFormValues = z.infer<typeof tableFormSchema>;
