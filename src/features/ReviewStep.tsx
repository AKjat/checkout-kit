import { useState } from 'react';
import { createOrder } from '@/api/mockApi';
import { Alert, Button, Card } from '@/components/ui';
import { lineTotal } from '@/domain/cart';
import { formatINR } from '@/domain/money';
import { findWindow } from '@/domain/pricing';
import { useCheckout } from '@/state/CheckoutContext';
import styles from './ReviewStep.module.scss';
import stepStyles from './Step.module.scss';
import { StepHeader } from './StepHeader';

export function ReviewStep() {
  const { state, dispatch, catalog, deliveryDays, totals } = useCheckout();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { address, slot } = state;
  const day = deliveryDays.find((d) => d.date === slot?.date);
  const window = findWindow(deliveryDays, slot);

  async function placeOrder() {
    if (!slot) return;
    setPending(true);
    setError(null);
    try {
      const order = await createOrder({
        lines: state.lines,
        address,
        slot,
        promoCode: totals.promo?.ok ? totals.promo.code : null,
        amount: totals.total,
      });
      dispatch({ type: 'orderCreated', order });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the order.');
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="step-heading" className={stepStyles.stack}>
      <StepHeader title="Review your order" lede="Check everything before you pay." />
      {error && <Alert tone="error">{error}</Alert>}
      {state.promoCode && totals.promo && !totals.promo.ok && (
        <Alert tone="warning" title={`${totals.promo.code} isn't applied`}>
          {totals.promo.message}
        </Alert>
      )}

      <Card>
        <div className={styles.heading}>
          <h3 className={stepStyles.sectionTitle}>Items</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch({ type: 'goTo', step: 'cart' })}
          >
            Edit cart
          </Button>
        </div>
        <ul className={styles.items}>
          {state.lines.map((line) => {
            const product = catalog[line.productId];
            if (!product) return null;
            return (
              <li key={line.productId}>
                <span>
                  {product.name} <span className={styles.qty}>× {line.quantity}</span>
                </span>
                <span className={styles.amount}>{formatINR(lineTotal(line, catalog))}</span>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <div className={styles.heading}>
          <h3 className={stepStyles.sectionTitle}>Delivery</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch({ type: 'goTo', step: 'delivery' })}
          >
            Edit delivery
          </Button>
        </div>
        <address className={styles.address}>
          <strong>{address.fullName}</strong>
          <br />
          {address.line1}
          {address.line2 && <>, {address.line2}</>}
          <br />
          {address.city}, {address.state} {address.pincode}
          <br />
          Mobile: {address.phone}
        </address>
        {day && window && (
          <p className={styles.slot}>
            Arrives <strong>{day.label}</strong>, {window.label}
          </p>
        )}
      </Card>

      <div className={stepStyles.actions}>
        <Button variant="ghost" onClick={() => dispatch({ type: 'goTo', step: 'delivery' })}>
          ← Back
        </Button>
        <Button size="lg" loading={pending} onClick={placeOrder}>
          Place order · {formatINR(totals.total)}
        </Button>
      </div>
    </section>
  );
}
