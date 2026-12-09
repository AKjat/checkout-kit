import { useState } from 'react';
import { markOrderPaid } from '@/api/mockApi';
import { Alert, Button, Card } from '@/components/ui';
import { env } from '@/config/env';
import { formatINR } from '@/domain/money';
import { simulatePayment } from '@/payment/demoGateway';
import { payWithRazorpay } from '@/payment/razorpay';
import type { PaymentOutcome } from '@/payment/types';
import { useCheckout } from '@/state/CheckoutContext';
import styles from './PaymentStep.module.scss';
import stepStyles from './Step.module.scss';
import { StepHeader } from './StepHeader';

export interface PaymentStepProps {
  /** Overrides the env key; mostly for stories and tests. */
  razorpayKeyId?: string;
}

export function PaymentStep({ razorpayKeyId = env.razorpayKeyId }: PaymentStepProps) {
  const { state, dispatch } = useCheckout();
  const [pending, setPending] = useState<null | 'razorpay' | 'success' | 'failure'>(null);
  const [message, setMessage] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);
  const order = state.order;
  const useRazorpay = razorpayKeyId.length > 0;

  if (!order) {
    return (
      <section aria-labelledby="step-heading">
        <StepHeader title="Payment" />
        <Alert tone="error">There's no order to pay for yet.</Alert>
      </section>
    );
  }

  async function handle(outcome: Promise<PaymentOutcome>, kind: NonNullable<typeof pending>) {
    if (!order) return;
    setPending(kind);
    setMessage(null);
    try {
      const result = await outcome;
      if (result.status === 'success') {
        const paid = await markOrderPaid(order.id, result.paymentId);
        dispatch({ type: 'orderPaid', order: paid });
        return;
      }
      setMessage(
        result.status === 'failed'
          ? {
              tone: 'error',
              text: `Payment failed: ${result.reason} No money was taken; you can try again.`,
            }
          : {
              tone: 'info',
              text: 'Payment window closed. Your order is saved; pay whenever you’re ready.',
            },
      );
    } catch (e) {
      setMessage({ tone: 'error', text: e instanceof Error ? e.message : 'Something went wrong.' });
    }
    setPending(null);
  }

  const request = {
    orderId: order.id,
    amount: order.amount,
    description: `Order ${order.id}`,
    customer: { name: order.address.fullName, contact: order.address.phone },
    cart: { lines: order.lines, promoCode: order.promoCode, slotWindowId: order.slot.windowId },
  };

  return (
    <section aria-labelledby="step-heading" className={stepStyles.stack}>
      <StepHeader title="Payment" lede={`Order ${order.id} · ${formatINR(order.amount)} due`} />
      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      <Card>
        <p className={styles.badge}>Test mode · no real money moves</p>
        {useRazorpay ? (
          <>
            <p>
              You’ll pay in Razorpay’s test checkout. Use card <code>4111 1111 1111 1111</code>, any
              future expiry and any CVV, or UPI ID <code>success@razorpay</code>.
            </p>
            <Button
              size="lg"
              fullWidth
              loading={pending === 'razorpay'}
              onClick={() => handle(payWithRazorpay(razorpayKeyId, request), 'razorpay')}
            >
              Pay {formatINR(order.amount)} with Razorpay
            </Button>
          </>
        ) : (
          <>
            <p>
              No Razorpay test key is configured, so this demo gateway stands in. Pick an outcome to
              see how the app handles it.
            </p>
            <div className={styles.demo}>
              <Button
                size="lg"
                loading={pending === 'success'}
                disabled={pending !== null}
                onClick={() => handle(simulatePayment(true), 'success')}
              >
                Pay {formatINR(order.amount)} (simulate success)
              </Button>
              <Button
                variant="secondary"
                size="lg"
                loading={pending === 'failure'}
                disabled={pending !== null}
                onClick={() => handle(simulatePayment(false), 'failure')}
              >
                Simulate a declined payment
              </Button>
            </div>
          </>
        )}
      </Card>
    </section>
  );
}
