const euros = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  trailingZeroDisplay: 'stripIfInteger',
});

export const formatAmount = (cents: number): string => euros.format(cents / 100);

export function parseAmount(raw: string): number | null {
  const [, whole, decimals = ''] = /^(\d+)(?:[.,](\d{1,2}))?€?$/.exec(raw.replace(/\s/g, '')) ?? [];
  if (whole === undefined) return null;
  return Number(whole) * 100 + Number(decimals.padEnd(2, '0'));
}

export function toAmountInput(cents: number | null): string {
  if (cents === null) return '';
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2).replace('.', ',');
}
