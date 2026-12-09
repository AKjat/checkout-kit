import type { CartLine, Paise } from '@/domain/types';

export interface PaymentRequest {
  /** Our own order id, sent to Razorpay as the receipt. */
  orderId: string;
  /** What the customer was shown; the server recomputes and must agree. */
  amount: Paise;
  description: string;
  customer: { name: string; contact: string };
  cart: { lines: CartLine[]; promoCode: string | null; slotWindowId: string | null };
}

export type PaymentOutcome =
  | { status: 'success'; paymentId: string }
  | { status: 'failed'; reason: string }
  | { status: 'dismissed' };
