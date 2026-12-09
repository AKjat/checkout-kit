import type { ReactNode } from 'react';
import { Card, PriceRow } from '@/components/ui';
import { formatINR } from '@/domain/money';
import { useCheckout } from '@/state/CheckoutContext';
import styles from './OrderSummary.module.scss';

export function OrderSummary({ action }: { action?: ReactNode }) {
  const { totals } = useCheckout();
  return (
    <Card as="aside" aria-labelledby="summary-heading" className={styles.summary}>
      <h2 id="summary-heading" className={styles.title}>
        Order summary
      </h2>
      <dl className={styles.list}>
        <PriceRow
          label={`Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'})`}
          amount={totals.subtotal}
        />
        {totals.discount > 0 && totals.promo?.ok && (
          <PriceRow
            label={`Promo ${totals.promo.code}`}
            amount={totals.discount}
            variant="discount"
          />
        )}
        <PriceRow
          label="Delivery"
          amount={totals.delivery}
          showFreeWhenZero={totals.subtotal > 0}
          note={
            totals.freeDeliveryGap > 0
              ? `Add ${formatINR(totals.freeDeliveryGap)} more for free delivery`
              : undefined
          }
        />
        {totals.slotSurcharge > 0 && (
          <PriceRow label="Evening slot" amount={totals.slotSurcharge} />
        )}
        <PriceRow label="Total" amount={totals.total} variant="total" />
      </dl>
      {action && <div className={styles.action}>{action}</div>}
    </Card>
  );
}
