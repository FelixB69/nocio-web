'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { fieldControlProps, FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CategoryField } from '@/features/categories/components/category-field';
import { keepDialogOpenOnEscape } from '@/features/categories/components/category-form';
import type { Category, Ticket } from '@/lib/api/types';
import type { TicketValues } from '../hooks/use-ticket-actions';
import { ticketFormSchema, type TicketFormValues } from '../schemas/ticket-form.schema';

interface TicketDialogProps {
  readonly open: boolean;
  /** Undefined to create one. */
  readonly ticket?: Ticket;
  /** Preselected on a new ticket. */
  readonly defaultCategory: Category | null;
  readonly onClose: () => void;
  readonly onSubmit: (values: TicketValues) => void;
  readonly onDelete: (ticket: Ticket) => void;
}

export function TicketDialog({ open, onClose, ...form }: TicketDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
        onEscapeKeyDown={keepDialogOpenOnEscape}
      >
        <TicketForm onClose={onClose} {...form} />
      </DialogContent>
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
  const [category, setCategory] = useState(ticket ? ticket.category : defaultCategory);

  const submit = handleSubmit(({ title, description }) => {
    onSubmit({ title, description: description || null, category });
    onClose();
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle>{ticket ? 'Modifier le ticket' : 'Nouveau ticket'}</DialogTitle>
        <DialogDescription>
          {ticket
            ? 'Les changements sont visibles tout de suite.'
            : 'Il arrivera en bas de « À faire ».'}
        </DialogDescription>
      </DialogHeader>

      <form id={id} onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FormField id={`${id}-title`} label="Titre" error={errors.title?.message}>
          <Input
            {...fieldControlProps(`${id}-title`, errors.title?.message)}
            autoComplete="off"
            placeholder="Réserver la salle"
            {...register('title')}
          />
        </FormField>
        <FormField id={`${id}-description`} label="Description" hint="(facultative)">
          <Textarea id={`${id}-description`} rows={4} {...register('description')} />
        </FormField>
      </form>

      <CategoryField id={`${id}-category`} value={category} onChange={setCategory} />

      <DialogFooter>
        {ticket && (
          <Button
            variant="destructive"
            className="sm:mr-auto"
            onClick={() => {
              onClose();
              onDelete(ticket);
            }}
          >
            <Trash2 aria-hidden />
            Supprimer
          </Button>
        )}
        <Button variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit" form={id}>
          {ticket ? 'Enregistrer' : 'Créer le ticket'}
        </Button>
      </DialogFooter>
    </>
  );
}
