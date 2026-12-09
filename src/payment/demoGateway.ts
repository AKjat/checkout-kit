import type { PaymentOutcome } from './types';

/** Stand-in gateway used when no Razorpay test key is configured (and in end-to-end tests). */
export function simulatePayment(succeed: boolean, latencyMs = 600): Promise<PaymentOutcome> {
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          succeed
            ? {
                status: 'success',
                paymentId: `pay_demo_${Math.random().toString(36).slice(2, 10)}`,
              }
            : { status: 'failed', reason: 'The bank declined this test payment.' },
        ),
      latencyMs,
    ),
  );
}
