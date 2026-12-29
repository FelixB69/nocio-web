'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { fieldControlProps, FormField } from '@/components/form-field';
import { Dialog, keepDialogOpenOnEscape } from '@/components/ui/dialog';
import { CategoryField } from '@/features/categories/components/category-field';
import type { Category, Ticket } from '@/lib/api/types';
import type { TicketValues } from '../hooks/use-ticket-actions';
import { ticketFormSchema, type TicketFormValues } from '../schemas/ticket-form.schema';
import { DueDateField } from './due-date-field';

interface TicketDialogProps {
  readonly open: boolean;
  readonly ticket?: Ticket;
  readonly defaultCategory: Category | null;
  readonly onClose: () => void;
  readonly onSubmit: (values: TicketValues) => void;
  readonly onDelete: (ticket: Ticket) => void;
}

export function TicketDialog({ open, onClose, ...form }: TicketDialogProps) {
  return (
    <Dialog
      open={open}
      title={form.ticket ? 'Modifier le ticket' : 'Nouveau ticket'}
      description={
        form.ticket
          ? 'Les changements sont visibles tout de suite.'
          : 'Il arrivera en bas de « À faire ».'
      }
      onClose={onClose}
      onEscapeKeyDown={keepDialogOpenOnEscape}
    >
      <TicketForm onClose={onClose} {...form} />
    </Dialog>
  );
}

function TicketForm({
  ticket,
  defaultCategory,
  onClose,
  onSubmit,
  onDelete,
}: Omit<TicketDialogProps, 'open'>) {
  const id = useId();
  const { register, handleSubmit, formState } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: { title: ticket?.title ?? '', description: ticket?.description ?? '' },
  });
  const { errors } = formState;
  const [dueDate, setDueDate] = useState(ticket?.dueDate ?? null);
  const [category, setCategory] = useState(ticket ? ticket.category : defaultCategory);

  const submit = handleSubmit(({ title, description }) => {
    onSubmit({ title, description: description || null, dueDate, category });
    onClose();
  });

  return (
    <>
      <form id={id} onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FormField id={`${id}-title`} label="Titre" error={errors.title?.message}>
          <input
            {...fieldControlProps(`${id}-title`, errors.title?.message)}
            className="input w-full"
            autoComplete="off"
            placeholder="Réserver la salle"
            {...register('title')}
          />
        </FormField>
        <FormField id={`${id}-description`} label="Description" hint="(facultative)">
          <textarea
            id={`${id}-description`}
            className="textarea field-sizing-content w-full py-3"
            {...register('description')}
          />
        </FormField>
      </form>

      <DueDateField id={`${id}-due-date`} value={dueDate} onChange={setDueDate} />
      <CategoryField id={`${id}-category`} value={category} onChange={setCategory} />

      <footer className="modal-action mt-0 flex-wrap max-sm:gap-1">
        {ticket && (
          <button
            type="button"
            className="btn mr-auto -ml-5.5 btn-ghost btn-error max-sm:-ml-2.5 max-sm:px-2.5"
            onClick={() => {
              onClose();
              onDelete(ticket);
            }}
          >
            Supprimer
          </button>
        )}
        <button type="button" className="btn btn-ghost max-sm:px-2.5" onClick={onClose}>
          Annuler
        </button>
        <button type="submit" form={id} className="btn btn-primary">
          {ticket ? 'Enregistrer' : 'Créer le ticket'}
        </button>
      </footer>
    </>
  );
}
