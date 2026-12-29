const DAY_IN_MS = 86_400_000;

const weekdayFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', timeZone: 'UTC' });
const dateFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function toLocalDate(day: string): Date {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, date);
}

export function daysUntil(day: string, today: string): number {
  return (Date.parse(day) - Date.parse(today)) / DAY_IN_MS;
}

export function formatDate(day: string): string {
  return dateFormat.format(new Date(day)).replace(/^1 /, '1er ');
}

export function formatDay(day: string): string {
  return `${weekdayFormat.format(new Date(day))} ${formatDate(day)}`;
}

export function formatNumericDate(day: string): string {
  return day.split('-').reverse().join('/');
}
