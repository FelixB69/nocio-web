'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { DialogFormFooter } from '@/components/dialog-form-footer';
import { fieldControlProps, FormField } from '@/components/form-field';
import { Dialog } from '@/components/ui/dialog';
import { UNKNOWN_ERROR } from '@/lib/api/error-messages';
import { ApiError } from '@/lib/api/unwrap';
import type { BudgetItem } from '@/lib/api/types';
import { toAmountInput } from '@/lib/amounts';
import {
  budgetItemFormSchema,
  type BudgetItemFormInput,
  type BudgetItemFormValues,
} from '../schemas/budget-forms.schema';

interface BudgetItemDialogProps {
  readonly open: boolean;
  readonly item?: BudgetItem;
  readonly onClose: () => void;
  readonly onSubmit: (values: BudgetItemFormValues) => Promise<void>;
  readonly onDelete: (item: BudgetItem) => void;
}

export function BudgetItemDialog({ open, onClose, ...form }: BudgetItemDialogProps) {
  return (
    <Dialog
      open={open}
      title={form.item ? 'Modifier la dépense' : 'Ajouter une dépense'}
      description={
        form.item
          ? 'L’estimation compte tant qu’aucun devis n’est retenu.'
          : 'La salle, le traiteur, les fleurs… Vous ajouterez ses devis ensuite.'
      }
      onClose={onClose}
    >
      <BudgetItemForm onClose={onClose} {...form} />
    </Dialog>
  );
}

function BudgetItemForm({
  item,
  onClose,
  onSubmit,
  onDelete,
}: Omit<BudgetItemDialogProps, 'open'>) {
  const id = useId();
  const { register, handleSubmit, setError, formState } = useForm<
    BudgetItemFormInput,
    unknown,
    BudgetItemFormValues
  >({
    resolver: zodResolver(budgetItemFormSchema),
    defaultValues: {
      name: item?.name ?? '',
      estimateInCents: toAmountInput(item?.estimateInCents ?? null),
    },
  });
  const { errors, isSubmitting } = formState;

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
      <FormField id={`${id}-name`} label="Nom" error={errors.name?.message}>
        <input
          {...fieldControlProps(`${id}-name`, errors.name?.message)}
          className="input w-full"
          autoComplete="off"
          placeholder="Traiteur"
          {...register('name')}
        />
      </FormField>
      <FormField
        id={`${id}-estimate`}
        label="Estimation en euros"
        hint="(facultatif)"
        error={errors.estimateInCents?.message}
      >
        <input
          {...fieldControlProps(`${id}-estimate`, errors.estimateInCents?.message)}
          className="input w-full"
          autoComplete="off"
          inputMode="decimal"
          {...register('estimateInCents')}
        />
      </FormField>
      <DialogFormFooter
        error={errors.root?.message}
        submitLabel={item ? 'Enregistrer' : 'Ajouter la dépense'}
        isSubmitting={isSubmitting}
        onClose={onClose}
        onDelete={
          item &&
          (() => {
            onClose();
            onDelete(item);
          })
        }
      />
    </form>
  );
}
