const DAY_IN_MS = 86_400_000;
const MONTHS_SHOWN = 12;

const weekdayFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', timeZone: 'UTC' });
const dateFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** The local calendar day, as `YYYY-MM-DD`. */
export function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function toLocalDate(day: string): Date {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, date);
}

/** Negative once the day is over. */
export function daysUntil(day: string, today: string): number {
  return (Date.parse(day) - Date.parse(today)) / DAY_IN_MS;
}

/** Out of the twelve months before the wedding. A month that has begun is not over. */
export function elapsedMonths(day: string, today: string): number {
  const to = new Date(day);
  const from = new Date(today);
  const remaining =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    (to.getUTCMonth() - from.getUTCMonth()) +
    (to.getUTCDate() > from.getUTCDate() ? 1 : 0);
  return Math.min(MONTHS_SHOWN, Math.max(0, MONTHS_SHOWN - remaining));
}

export function describeDays(days: number): string {
  if (days === 0) return 'C’est aujourd’hui';
  if (days === 1) return 'C’est demain';
  if (days === -1) return 'C’était hier';
  return days > 0 ? `${days} jours` : `Il y a ${-days} jours`;
}

export function formatDate(day: string): string {
  return dateFormat.format(new Date(day)).replace(/^1 /, '1er ');
}

export function formatDay(day: string): string {
  return `${weekdayFormat.format(new Date(day))} ${formatDate(day)}`;
}
