const EUROS = {
  style: 'currency',
  currency: 'EUR',
  trailingZeroDisplay: 'stripIfInteger',
} as const;
const euros = new Intl.NumberFormat('fr-FR', EUROS);
const signedEuros = new Intl.NumberFormat('fr-FR', { ...EUROS, signDisplay: 'exceptZero' });

export const formatAmount = (cents: number): string => euros.format(cents / 100);

export const formatDifference = (cents: number): string => signedEuros.format(cents / 100);

export function parseAmount(raw: string): number | null {
  const [, whole, decimals = ''] = /^(\d+)(?:[.,](\d{1,2}))?€?$/.exec(raw.replace(/\s/g, '')) ?? [];
  if (whole === undefined) return null;
  return Number(whole) * 100 + Number(decimals.padEnd(2, '0'));
}

export function toAmountInput(cents: number | null): string {
  if (cents === null) return '';
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2).replace('.', ',');
}
