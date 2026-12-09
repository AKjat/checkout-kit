import type { Paise } from './types';

const whole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const fractional = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats paise as rupees, dropping ".00" for whole amounts: 129900 -> "₹1,299". */
export function formatINR(amount: Paise): string {
  const formatter = amount % 100 === 0 ? whole : fractional;
  return formatter.format(amount / 100);
}

export const rupees = (value: number): Paise => Math.round(value * 100);
