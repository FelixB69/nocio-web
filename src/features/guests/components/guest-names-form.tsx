'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { fieldControlProps, FormField } from '@/components/form-field';
import { UNKNOWN_ERROR } from '@/lib/api/error-messages';
import { ApiError } from '@/lib/api/unwrap';
import {
  GUEST_GROUP_MAX_SIZE,
  guestGroupFormSchema,
  type GuestGroupFormValues,
} from '../schemas/guest-group-form.schema';

interface GuestNamesFormProps {
  readonly initialValues: GuestGroupFormValues;
  readonly submitLabel: string;
  readonly autoFocus?: boolean;
  readonly onSubmit: (values: GuestGroupFormValues) => Promise<void>;
  readonly children: ReactNode;
}

export function GuestNamesForm({
  initialValues,
  submitLabel,
  autoFocus,
  onSubmit,
  children,
}: GuestNamesFormProps) {
  const id = useId();
  const { control, register, handleSubmit, setError, setFocus, formState } =
    useForm<GuestGroupFormValues>({
      resolver: zodResolver(guestGroupFormSchema),
      defaultValues: initialValues,
    });
  const { fields, append, remove } = useFieldArray({ control, name: 'guests' });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async (submittedValues) => {
    try {
      await onSubmit(submittedValues);
    } catch (cause) {
      setError('root', { message: cause instanceof ApiError ? cause.message : UNKNOWN_ERROR });
    }
  });

  const removeRow = (index: number) => {
    remove(index);
    setTimeout(() => setFocus(`guests.${Math.max(index - 1, 0)}.name`));
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <FormField id={`${id}-name`} label="Nom du groupe" error={errors.name?.message}>
        <input
          {...fieldControlProps(`${id}-name`, errors.name?.message)}
          className="input w-full"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="Famille Martin"
          {...register('name')}
        />
      </FormField>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">
          {fields.length > 1 ? 'Prénoms ou surnoms' : 'Prénom ou surnom'}
        </legend>
        {fields.map((field, index) => {
          const inputId = `${id}-${index}`;
          const error = errors.guests?.[index]?.name?.message;
          return (
            <div key={field.id} className="flex flex-col gap-2">
              <div className="flex items-center gap-1">
                <input
                  {...fieldControlProps(inputId, error)}
                  aria-label={`Personne ${index + 1}`}
                  className="input min-w-0 flex-1"
                  autoComplete="off"
                  placeholder={index === 0 ? 'Mamie Jo' : undefined}
                  {...register(`guests.${index}.name`)}
                />
                {fields.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-square btn-ghost"
                    aria-label={`Retirer la personne ${index + 1}`}
                    onClick={() => removeRow(index)}
                  >
                    <X className="size-5" aria-hidden />
                  </button>
                )}
              </div>
              {error && (
                <p id={`${inputId}-error`} role="alert" className="text-sm text-error">
                  {error}
                </p>
              )}
            </div>
          );
        })}
        {fields.length < GUEST_GROUP_MAX_SIZE && (
          <button
            type="button"
            className="btn mt-1 self-start btn-neutral"
            onClick={() => append({ name: '' })}
          >
            <Plus className="size-4" aria-hidden />
            Ajouter un nom
          </button>
        )}
      </fieldset>

      {errors.root && (
        <p role="alert" className="text-sm text-error">
          {errors.root.message}
        </p>
      )}

      <footer className="modal-action mt-0 flex-wrap max-sm:gap-1">
        {children}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {submitLabel}
        </button>
      </footer>
    </form>
  );
}
