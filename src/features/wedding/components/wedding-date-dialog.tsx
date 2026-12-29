'use client';

import { useState } from 'react';
import { Calendar } from '@/components/calendar';
import { Dialog, DialogCloseButton } from '@/components/ui/dialog';
import { formatDate } from '@/lib/days';
import { useWeddingActions } from '../hooks/use-wedding-actions';

interface WeddingDateDialogProps {
  readonly open: boolean;
  readonly date: string | null;
  readonly today: string;
  readonly onClose: () => void;
}

export function WeddingDateDialog({ open, onClose, ...form }: WeddingDateDialogProps) {
  return (
    <Dialog
      open={open}
      title="Date du mariage"
      description="Vous pourrez la changer à tout moment."
      onClose={onClose}
    >
      <WeddingDateForm onClose={onClose} {...form} />
      <DialogCloseButton />
    </Dialog>
  );
}

function WeddingDateForm({ date, today, onClose }: Omit<WeddingDateDialogProps, 'open'>) {
  const { update } = useWeddingActions();
  const [day, setDay] = useState(date);
  const save = (next: string | null) => update.mutate({ date: next }, { onSuccess: onClose });

  return (
    <>
      <Calendar day={day} today={today} firstDay={today} monthsAhead={6} onChange={setDay} />
      <footer className="flex flex-col gap-1">
        {update.error && (
          <p role="alert" className="pb-2 text-sm text-error">
            {update.error.message}
          </p>
        )}
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => save(day)}
          disabled={day === null || update.isPending}
        >
          {day === null ? 'Choisir la date' : `Choisir le ${formatDate(day)}`}
        </button>
        {date !== null && (
          <button
            type="button"
            className="btn btn-ghost btn-error"
            onClick={() => save(null)}
            disabled={update.isPending}
          >
            Retirer la date
          </button>
        )}
      </footer>
    </>
  );
}
