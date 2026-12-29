const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function toCents(price: number): number {
  return Math.round(price * 100);
}

export function formatCents(cents: number): string {
  return currencyFormatter.format(cents / 100);
}
