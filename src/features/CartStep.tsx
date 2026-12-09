import { Button, Card, QuantityInput } from '@/components/ui';
import { lineTotal, maxQuantityFor } from '@/domain/cart';
import { formatINR } from '@/domain/money';
import { useCheckout } from '@/state/CheckoutContext';
import styles from './CartStep.module.scss';
import { PromoForm } from './PromoForm';
import stepStyles from './Step.module.scss';
import { StepHeader } from './StepHeader';

export function CartStep() {
  const { state, dispatch, catalog } = useCheckout();

  if (state.lines.length === 0) {
    return (
      <section aria-labelledby="step-heading">
        <StepHeader
          title="Your cart is empty"
          lede="Pick a few things from the shop to get started."
        />
        <Button onClick={() => dispatch({ type: 'goTo', step: 'shop' })}>Browse products</Button>
      </section>
    );
  }

  return (
    <section aria-labelledby="step-heading" className={stepStyles.stack}>
      <StepHeader title="Your cart" />
      <Card>
        <table className={styles.table}>
          <caption className="visually-hidden">Items in your cart</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Quantity</th>
              <th scope="col" className={styles.num}>
                Total
              </th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {state.lines.map((line) => {
              const product = catalog[line.productId];
              if (!product) return null;
              return (
                <tr key={line.productId} data-testid={`line-${product.id}`}>
                  <th scope="row" className={styles.item}>
                    <span
                      className={styles.thumb}
                      style={{ background: product.swatch }}
                      aria-hidden="true"
                    >
                      {product.emoji}
                    </span>
                    <span>
                      <span className={styles.name}>{product.name}</span>
                      <span className={styles.unit}>{formatINR(product.price)} each</span>
                    </span>
                  </th>
                  <td>
                    <QuantityInput
                      value={line.quantity}
                      max={maxQuantityFor(product)}
                      itemName={product.name}
                      onChange={(quantity) => dispatch({ type: 'setQuantity', product, quantity })}
                    />
                  </td>
                  <td className={styles.num} data-testid={`line-total-${product.id}`}>
                    {formatINR(lineTotal(line, catalog))}
                  </td>
                  <td className={styles.remove}>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => dispatch({ type: 'remove', productId: product.id })}
                      aria-label={`Remove ${product.name}`}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <Card>
        <h3 className={stepStyles.sectionTitle}>Have a promo code?</h3>
        <PromoForm />
      </Card>
      <div className={stepStyles.actions}>
        <Button variant="ghost" onClick={() => dispatch({ type: 'goTo', step: 'shop' })}>
          ← Keep shopping
        </Button>
        <Button onClick={() => dispatch({ type: 'goTo', step: 'delivery' })}>
          Continue to delivery
        </Button>
      </div>
    </section>
  );
}
