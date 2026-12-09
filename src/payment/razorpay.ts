import { formatINR } from '@/domain/money';
import { createRazorpayOrder, verifyRazorpayPayment, type RazorpaySuccessResponse } from './api';
import type { PaymentOutcome, PaymentRequest } from './types';

const SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

interface RazorpayFailure {
  error: { description?: string; reason?: string };
}
interface RazorpayInstance {
  open(): void;
  on(event: 'payment.failed', cb: (resp: RazorpayFailure) => void): void;
}
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayCtor;
  }
}

let scriptPromise: Promise<RazorpayCtor> | null = null;

export function loadRazorpay(): Promise<RazorpayCtor> {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  scriptPromise ??= new Promise<RazorpayCtor>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () =>
      window.Razorpay
        ? resolve(window.Razorpay)
        : reject(new Error('Razorpay failed to initialise.'));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Could not load Razorpay Checkout. Check your connection.'));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

type ModalResult =
  | { kind: 'success'; response: RazorpaySuccessResponse }
  | { kind: 'failed'; reason: string }
  | { kind: 'dismissed' };

/**
 * Full Razorpay Standard Checkout flow (test mode only):
 * 1. server creates an order for the server-computed amount,
 * 2. the modal opens with that order_id,
 * 3. the server verifies the returned signature before we treat the order as paid.
 * Only the public key id is used in the browser; the secret stays on the server.
 */
export async function payWithRazorpay(
  keyId: string,
  request: PaymentRequest,
): Promise<PaymentOutcome> {
  if (!keyId.startsWith('rzp_test_')) {
    return {
      status: 'failed',
      reason: 'Only Razorpay test keys (rzp_test_…) are allowed in this demo.',
    };
  }
  try {
    const [order, Razorpay] = await Promise.all([createRazorpayOrder(request), loadRazorpay()]);
    if (order.amount !== request.amount) {
      return {
        status: 'failed',
        reason: `The server priced this order at ${formatINR(order.amount)}, not ${formatINR(request.amount)}. Go back and review your order.`,
      };
    }

    const result = await new Promise<ModalResult>((resolve) => {
      const rzp = new Razorpay({
        key: keyId,
        order_id: order.order_id,
        amount: order.amount,
        currency: order.currency,
        name: 'Kettle & Crumb (demo)',
        description: request.description,
        notes: { receipt: request.orderId },
        prefill: { name: request.customer.name, contact: request.customer.contact },
        theme: { color: '#1F3864' },
        handler: (response: RazorpaySuccessResponse) => resolve({ kind: 'success', response }),
        modal: { ondismiss: () => resolve({ kind: 'dismissed' }) },
      });
      rzp.on('payment.failed', (resp) =>
        resolve({ kind: 'failed', reason: resp.error.description ?? 'Payment failed.' }),
      );
      rzp.open();
    });

    if (result.kind === 'dismissed') return { status: 'dismissed' };
    if (result.kind === 'failed') return { status: 'failed', reason: result.reason };

    const { verified } = await verifyRazorpayPayment(result.response);
    if (!verified) return { status: 'failed', reason: 'The payment could not be verified.' };
    return { status: 'success', paymentId: result.response.razorpay_payment_id };
  } catch (e) {
    return { status: 'failed', reason: e instanceof Error ? e.message : 'Payment failed.' };
  }
}
