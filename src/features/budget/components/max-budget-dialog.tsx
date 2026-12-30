'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { DialogFormFooter } from '@/components/dialog-form-footer';
import { fieldControlProps, FormField } from '@/components/form-field';
import { Dialog } from '@/components/ui/dialog';
import { useWeddingActions } from '@/features/wedding/hooks/use-wedding-actions';
import { toAmountInput } from '@/lib/amounts';
import {
  maxBudgetFormSchema,
  type MaxBudgetFormInput,
  type MaxBudgetFormValues,
} from '../schemas/budget-forms.schema';

interface MaxBudgetDialogProps {
  readonly open: boolean;
  readonly maxBudgetInCents: number | null;
  readonly onClose: () => void;
}

export function MaxBudgetDialog({ open, onClose, ...form }: MaxBudgetDialogProps) {
  return (
    <Dialog
      open={open}
      title="Budget maximum"
      description="La somme que vous ne voulez pas dépasser."
      onClose={onClose}
    >
      <MaxBudgetForm onClose={onClose} {...form} />
    </Dialog>
  );
}

function MaxBudgetForm({ maxBudgetInCents, onClose }: Omit<MaxBudgetDialogProps, 'open'>) {
  const id = useId();
  const { update } = useWeddingActions();
  const { register, handleSubmit, formState } = useForm<
    MaxBudgetFormInput,
    unknown,
    MaxBudgetFormValues
  >({
    resolver: zodResolver(maxBudgetFormSchema),
    defaultValues: { maxBudgetInCents: toAmountInput(maxBudgetInCents) },
  });
  const fieldError = formState.errors.maxBudgetInCents?.message;
  const save = (amount: number | null) =>
    update.mutate({ maxBudgetInCents: amount }, { onSuccess: onClose });

  return (
    <form
      onSubmit={handleSubmit((values) => save(values.maxBudgetInCents))}
      noValidate
      className="flex flex-col gap-6"
    >
      <FormField id={id} label="Montant en euros" error={fieldError}>
        <input
          {...fieldControlProps(id, fieldError)}
          className="input w-full"
          autoComplete="off"
          inputMode="decimal"
          placeholder="20 000"
          {...register('maxBudgetInCents')}
        />
      </FormField>
      <DialogFormFooter
        error={update.error?.message}
        submitLabel="Enregistrer"
        deleteLabel="Retirer"
        isSubmitting={update.isPending}
        onClose={onClose}
        onDelete={maxBudgetInCents === null ? undefined : () => save(null)}
      />
    </form>
  );
}
