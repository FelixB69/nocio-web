'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Minus, Plus } from 'lucide-react';
import { useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { fieldControlProps, FormField } from '@/components/form-field';
import { Dialog } from '@/components/ui/dialog';
import { UNKNOWN_ERROR } from '@/lib/api/error-messages';
import { ApiError } from '@/lib/api/unwrap';
import type { TableWithGuests } from '../lib/seating-plan';
import {
  TABLE_MAX_SEATS,
  TABLE_MIN_SEATS,
  tableFormSchema,
  type TableFormValues,
} from '../schemas/table-form.schema';

interface TableDialogProps {
  readonly open: boolean;
  readonly table?: TableWithGuests;
  readonly usualSeatCount: number;
  readonly otherCoupleTable?: TableWithGuests;
  readonly onClose: () => void;
  readonly onSubmit: (values: TableFormValues) => Promise<void>;
  readonly onDelete: (table: TableWithGuests) => void;
}

export function TableDialog({ open, onClose, ...form }: TableDialogProps) {
  return (
    <Dialog
      open={open}
      title={form.table ? 'Modifier la table' : 'Ajouter une table'}
      description="Un nom court se lit mieux au centre de la table."
      onClose={onClose}
    >
      <TableForm onClose={onClose} {...form} />
    </Dialog>
  );
}

function TableForm({
  table,
  usualSeatCount,
  otherCoupleTable,
  onClose,
  onSubmit,
  onDelete,
}: Omit<TableDialogProps, 'open'>) {
  const id = useId();
  const { register, control, handleSubmit, setValue, setError, formState } =
    useForm<TableFormValues>({
      resolver: zodResolver(tableFormSchema),
      defaultValues: {
        name: table?.name ?? '',
        seatCount: table?.seatCount ?? usualSeatCount,
        isCoupleTable: table?.isCoupleTable ?? false,
      },
    });
  const { errors, isSubmitting } = formState;
  const seatCount = useWatch({ control, name: 'seatCount' });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      onClose();
    } catch (cause) {
      setError('root', { message: cause instanceof ApiError ? cause.message : UNKNOWN_ERROR });
    }
  });

  const changeSeatCount = (step: number) => {
    const current = Number.isInteger(seatCount) ? seatCount : usualSeatCount;
    const next = Math.min(TABLE_MAX_SEATS, Math.max(TABLE_MIN_SEATS, current + step));
    setValue('seatCount', next, { shouldValidate: true });
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <FormField id={`${id}-name`} label="Nom" error={errors.name?.message}>
        <input
          {...fieldControlProps(`${id}-name`, errors.name?.message)}
          className="input w-full"
          autoComplete="off"
          placeholder="Lilas"
          {...register('name')}
        />
      </FormField>

      <FormField id={`${id}-seats`} label="Nombre de places" error={errors.seatCount?.message}>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-square btn-neutral"
            aria-label="Une place de moins"
            disabled={seatCount <= TABLE_MIN_SEATS}
            onClick={() => changeSeatCount(-1)}
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <input
            {...fieldControlProps(`${id}-seats`, errors.seatCount?.message)}
            type="number"
            inputMode="numeric"
            min={TABLE_MIN_SEATS}
            max={TABLE_MAX_SEATS}
            className="input w-20 [appearance:textfield] pr-4 text-center tabular-nums [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none"
            {...register('seatCount', { valueAsNumber: true })}
          />
          <button
            type="button"
            className="btn btn-square btn-neutral"
            aria-label="Une place de plus"
            disabled={seatCount >= TABLE_MAX_SEATS}
            onClick={() => changeSeatCount(1)}
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
      </FormField>

      <div className="flex gap-3.5">
        <input
          id={`${id}-couple`}
          type="checkbox"
          className="checkbox mt-0.5 size-6 rounded-md checkbox-primary"
          aria-describedby={`${id}-couple-hint`}
          disabled={otherCoupleTable !== undefined}
          {...register('isCoupleTable')}
        />
        <div className="flex flex-col gap-0.5">
          <label htmlFor={`${id}-couple`} className="cursor-pointer font-semibold">
            Table des mariés
          </label>
          <p id={`${id}-couple-hint`} className="text-sm text-secondary">
            {otherCoupleTable
              ? `Vous êtes déjà à la table « ${otherCoupleTable.name} ».`
              : 'Deux places vous y sont réservées.'}
          </p>
        </div>
      </div>

      {errors.root && (
        <p role="alert" className="text-sm text-error">
          {errors.root.message}
        </p>
      )}

      <footer className="modal-action mt-0 flex-wrap max-sm:gap-1">
        {table && (
          <button
            type="button"
            className="btn mr-auto -ml-5.5 btn-ghost btn-error max-sm:-ml-2.5 max-sm:px-2.5"
            onClick={() => {
              onClose();
              onDelete(table);
            }}
          >
            Supprimer
          </button>
        )}
        <button type="button" className="btn btn-ghost max-sm:px-2.5" onClick={onClose}>
          Annuler
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {table ? 'Enregistrer' : 'Ajouter la table'}
        </button>
      </footer>
    </form>
  );
}
