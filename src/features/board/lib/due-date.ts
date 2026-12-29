import type { Ticket, TicketStatus } from '@/lib/api/types';
import { daysUntil, formatNumericDate } from '@/lib/days';

export function isLate({ dueDate, status }: Pick<Ticket, 'dueDate' | 'status'>, today: string) {
  return dueDate !== null && status !== 'DONE' && dueDate < today;
}

export function describeDueDate(dueDate: string, status: TicketStatus, today: string): string {
  const date = formatNumericDate(dueDate);
  if (status !== 'DONE') {
    const days = daysUntil(dueDate, today);
    if (days === 0) return "Aujourd'hui";
    if (days === 1) return 'Demain';
    if (days === -1) return `${date}, en retard d'un jour`;
    if (days < 0) return `${date}, en retard de ${-days} jours`;
  }
  return date;
}
