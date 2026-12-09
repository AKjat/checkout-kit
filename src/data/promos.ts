import type { PromoRule } from '@/domain/promo';

export const PROMO_RULES: PromoRule[] = [
  {
    code: 'WELCOME10',
    kind: 'percent',
    percent: 10,
    maxDiscount: 20000,
    description: '10% off your order, up to ₹200.',
  },
  {
    code: 'FLAT150',
    kind: 'flat',
    amount: 15000,
    minSubtotal: 99900,
    description: '₹150 off orders of ₹999 or more.',
  },
  {
    code: 'BULK500',
    kind: 'flat',
    amount: 50000,
    minSubtotal: 299900,
    description: '₹500 off orders of ₹2,999 or more.',
  },
  {
    code: 'SNACKBOGO',
    kind: 'bogo',
    productIds: ['almond-biscotti', 'ginger-cookies'],
    description: 'Buy one, get one free on biscotti and cookies.',
  },
  {
    code: 'MONSOON25',
    kind: 'percent',
    percent: 25,
    expiresAt: '2024-09-30T23:59:59+05:30',
    description: 'Expired seasonal offer (kept to demo the expiry rule).',
  },
];
