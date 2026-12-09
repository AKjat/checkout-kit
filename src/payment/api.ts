import type { PaymentRequest } from './types';

export interface RazorpayOrder {
  order_id: string;
  amount: number;
  currency: string;
}

export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

async function post<T>(url: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the payment server. Check your connection.');
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? `Payment server error (${res.status}).`);
  return data;
}

/** POST /api/create-order: the server prices the cart and creates a Razorpay order. */
export function createRazorpayOrder(request: PaymentRequest): Promise<RazorpayOrder> {
  return post<RazorpayOrder>('/api/create-order', { ...request.cart, receipt: request.orderId });
}

/** POST /api/verify-payment: the server checks the HMAC signature with the key secret. */
export function verifyRazorpayPayment(
  payload: RazorpaySuccessResponse,
): Promise<{ verified: boolean }> {
  return post<{ verified: boolean }>('/api/verify-payment', payload);
}
