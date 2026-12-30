'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { DialogFormFooter } from '@/components/dialog-form-footer';
import { fieldControlProps, FormField } from '@/components/form-field';
import { Dialog } from '@/components/ui/dialog';
import { UNKNOWN_ERROR } from '@/lib/api/error-messages';
import { ApiError } from '@/lib/api/unwrap';
import type { BudgetItem, Quote } from '@/lib/api/types';
import { formatAmount, parseAmount, toAmountInput } from '@/lib/amounts';
import { describeQuotePrice, quoteTotal } from '../lib/forecast';
import {
  quoteFormSchema,
  type QuoteFormInput,
  type QuoteFormValues,
} from '../schemas/budget-forms.schema';

interface QuoteDialogProps {
  readonly open: boolean;
  readonly item: BudgetItem;
  readonly quote?: Quote;
  readonly people: number;
  readonly onClose: () => void;
  readonly onSubmit: (values: QuoteFormValues) => Promise<void>;
  readonly onDelete: (quote: Quote) => void;
}

export function QuoteDialog({ open, item, onClose, ...form }: QuoteDialogProps) {
  return (
    <Dialog
      open={open}
      title={form.quote ? 'Modifier le devis' : 'Ajouter un devis'}
      description={`Pour la dépense « ${item.name} ». Les prix sont en euros, taxes comprises.`}
      onClose={onClose}
    >
      <QuoteForm onClose={onClose} {...form} />
    </Dialog>
  );
}

function QuoteForm({
  quote,
  people,
  onClose,
  onSubmit,
  onDelete,
}: Omit<QuoteDialogProps, 'open' | 'item'>) {
  const id = useId();
  const { register, control, handleSubmit, setError, formState } = useForm<
    QuoteFormInput,
    unknown,
    QuoteFormValues
  >({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      vendorName: quote?.vendorName ?? '',
      fixedPriceInCents: toAmountInput(quote?.fixedPriceInCents || null),
      pricePerPersonInCents: toAmountInput(quote?.pricePerPersonInCents || null),
    },
  });
  const { errors, isSubmitting } = formState;
  const [fixedPrice, pricePerPerson] = useWatch({
    control,
    name: ['fixedPriceInCents', 'pricePerPersonInCents'],
  });
  const typedPrice = {
    fixedPriceInCents: parseAmount(fixedPrice) ?? 0,
    pricePerPersonInCents: parseAmount(pricePerPerson) ?? 0,
  };

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      onClose();
    } catch (cause) {
      setError('root', { message: cause instanceof ApiError ? cause.message : UNKNOWN_ERROR });
    }
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <FormField id={`${id}-vendor`} label="Prestataire" error={errors.vendorName?.message}>
        <input
          {...fieldControlProps(`${id}-vendor`, errors.vendorName?.message)}
          className="input w-full"
          autoComplete="off"
          placeholder="Maison Perrin"
          {...register('vendorName')}
        />
      </FormField>
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField id={`${id}-fixed`} label="Prix fixe" error={errors.fixedPriceInCents?.message}>
            <input
              {...fieldControlProps(`${id}-fixed`, errors.fixedPriceInCents?.message)}
              className="input w-full"
              autoComplete="off"
              inputMode="decimal"
              {...register('fixedPriceInCents')}
            />
          </FormField>
          <FormField
            id={`${id}-per-person`}
            label="Prix par personne"
            error={errors.pricePerPersonInCents?.message}
          >
            <input
              {...fieldControlProps(`${id}-per-person`, errors.pricePerPersonInCents?.message)}
              className="input w-full"
              autoComplete="off"
              inputMode="decimal"
              {...register('pricePerPersonInCents')}
            />
          </FormField>
        </div>
        <p className="text-sm text-secondary">
          {typedPrice.pricePerPersonInCents > 0
            ? `${describeQuotePrice(typedPrice, people)} = ${formatAmount(quoteTotal(typedPrice, people))}`
            : `Remplissez l’un des deux, ou les deux. Le prix par personne est multiplié par ${people} : vos invités attendus et vous deux.`}
        </p>
      </div>
      <DialogFormFooter
        error={errors.root?.message}
        submitLabel={quote ? 'Enregistrer' : 'Ajouter le devis'}
        isSubmitting={isSubmitting}
        onClose={onClose}
        onDelete={
          quote &&
          (() => {
            onClose();
            onDelete(quote);
          })
        }
      />
    </form>
  );
}
