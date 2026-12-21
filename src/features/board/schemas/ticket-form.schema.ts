import { z } from 'zod';

export const TICKET_TITLE_MAX_LENGTH = 120;

export const ticketFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Donnez un titre au ticket.')
    .max(TICKET_TITLE_MAX_LENGTH, `${TICKET_TITLE_MAX_LENGTH} caractères maximum.`),
  description: z.string().trim(),
});

export type TicketFormValues = z.infer<typeof ticketFormSchema>;
