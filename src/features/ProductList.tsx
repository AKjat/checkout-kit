import { Button } from '@/components/ui';
import { maxQuantityFor } from '@/domain/cart';
import { formatINR } from '@/domain/money';
import { useCheckout } from '@/state/CheckoutContext';
import styles from './ProductList.module.scss';
import { StepHeader } from './StepHeader';

export function ProductList() {
  const { products, state, dispatch } = useCheckout();
  const inCart = (id: string) => state.lines.find((l) => l.productId === id)?.quantity ?? 0;

  return (
    <section aria-labelledby="step-heading">
      <StepHeader
        title="Shop the tea counter"
        lede="Small-batch teas, snacks and gear. Prices include taxes."
      />
      <ul className={styles.grid}>
        {products.map((product) => {
          const max = maxQuantityFor(product);
          const qty = inCart(product.id);
          const soldOut = max === 0;
          const atLimit = !soldOut && qty >= max;
          return (
            <li key={product.id} className={styles.card}>
              <div
                className={styles.tile}
                style={{ background: product.swatch }}
                aria-hidden="true"
              >
                <span>{product.emoji}</span>
              </div>
              <div className={styles.body}>
                <h3 className={styles.name}>{product.name}</h3>
                <p className={styles.description}>{product.description}</p>
                <div className={styles.footer}>
                  <span className={styles.price}>{formatINR(product.price)}</span>
                  <Button
                    size="sm"
                    variant={qty > 0 ? 'secondary' : 'primary'}
                    disabled={soldOut || atLimit}
                    onClick={() => dispatch({ type: 'add', product })}
                    aria-label={
                      soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`
                    }
                  >
                    {soldOut
                      ? 'Sold out'
                      : atLimit
                        ? 'Limit reached'
                        : qty > 0
                          ? `Add another (${qty})`
                          : 'Add to cart'}
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
