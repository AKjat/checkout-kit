import { Button, Card } from '@/components/ui';
import { formatINR } from '@/domain/money';
import { findWindow } from '@/domain/pricing';
import { useCheckout } from '@/state/CheckoutContext';
import styles from './ConfirmationStep.module.scss';
import { StepHeader } from './StepHeader';

export function ConfirmationStep() {
  const { state, dispatch, deliveryDays } = useCheckout();
  const order = state.order;
  if (!order) return null;
  const day = deliveryDays.find((d) => d.date === order.slot.date);
  const window = findWindow(deliveryDays, order.slot);

  return (
    <section aria-labelledby="step-heading" className={styles.wrap}>
      <div className={styles.icon} aria-hidden="true">
        ✓
      </div>
      <StepHeader title="Thank you! Your order is confirmed." />
      <Card>
        <dl className={styles.facts}>
          <div>
            <dt>Order</dt>
            <dd data-testid="order-id">{order.id}</dd>
          </div>
          <div>
            <dt>Payment</dt>
            <dd>{order.paymentId}</dd>
          </div>
          <div>
            <dt>Amount paid</dt>
            <dd>{formatINR(order.amount)}</dd>
          </div>
          {day && window && (
            <div>
              <dt>Delivery</dt>
              <dd>
                {day.label}, {window.label}
              </dd>
            </div>
          )}
        </dl>
      </Card>
      <Button onClick={() => dispatch({ type: 'reset' })}>Start a new order</Button>
    </section>
  );
}
