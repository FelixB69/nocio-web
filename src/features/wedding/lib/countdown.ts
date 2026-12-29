const MONTHS_SHOWN = 12;

export function elapsedMonths(day: string, today: string): number {
  const to = new Date(day);
  const from = new Date(today);
  const remaining =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    (to.getUTCMonth() - from.getUTCMonth()) +
    (to.getUTCDate() > from.getUTCDate() ? 1 : 0);
  return Math.min(MONTHS_SHOWN, Math.max(0, MONTHS_SHOWN - remaining));
}

export function describeCloseDay(days: number): string | null {
  if (days > 1) return null;
  if (days === 1) return 'C’est demain';
  if (days === 0) return 'C’est aujourd’hui';
  if (days === -1) return 'C’était hier';
  return `Il y a ${-days} jours`;
}
