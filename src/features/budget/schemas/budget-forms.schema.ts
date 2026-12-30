import { z } from 'zod';
import { parseAmount } from '@/lib/amounts';

export const BUDGET_ITEM_NAME_MAX_LENGTH = 80;
export const VENDOR_NAME_MAX_LENGTH = 80;
export const AMOUNT_MAX_IN_CENTS = 100_000_000;

const amount = z.string().transform((raw, context): number | null => {
  if (raw.trim() === '') return null;
  const cents = parseAmount(raw);
  if (cents === null) {
    context.addIssue({ code: 'custom', message: 'Écrivez un montant comme 1500 ou 85,50.' });
    return z.NEVER;
  }
  if (cents > AMOUNT_MAX_IN_CENTS) {
    context.addIssue({ code: 'custom', message: 'Un million d’euros maximum.' });
    return z.NEVER;
  }
  return cents;
});

const price = amount.transform((cents) => cents ?? 0);

export const budgetItemFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Donnez un nom à la dépense.')
    .max(BUDGET_ITEM_NAME_MAX_LENGTH, `${BUDGET_ITEM_NAME_MAX_LENGTH} caractères maximum.`),
  estimateInCents: amount,
});

export const quoteFormSchema = z
  .object({
    vendorName: z
      .string()
      .trim()
      .min(1, 'Donnez le nom du prestataire.')
      .max(VENDOR_NAME_MAX_LENGTH, `${VENDOR_NAME_MAX_LENGTH} caractères maximum.`),
    fixedPriceInCents: price,
    pricePerPersonInCents: price,
  })
  .refine(
    ({ fixedPriceInCents, pricePerPersonInCents }) => fixedPriceInCents + pricePerPersonInCents > 0,
    { path: ['fixedPriceInCents'], message: 'Indiquez au moins un des deux prix.' },
  );

export const maxBudgetFormSchema = z.object({
  maxBudgetInCents: price.refine((cents) => cents > 0, 'Indiquez un montant.'),
});

export type BudgetItemFormInput = z.input<typeof budgetItemFormSchema>;
export type BudgetItemFormValues = z.output<typeof budgetItemFormSchema>;
export type QuoteFormInput = z.input<typeof quoteFormSchema>;
export type QuoteFormValues = z.output<typeof quoteFormSchema>;
export type MaxBudgetFormInput = z.input<typeof maxBudgetFormSchema>;
export type MaxBudgetFormValues = z.output<typeof maxBudgetFormSchema>;
