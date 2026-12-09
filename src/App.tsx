import { useEffect, useRef } from 'react';
import { Alert, Button, Stepper } from '@/components/ui';
import { CartStep } from '@/features/CartStep';
import { ConfirmationStep } from '@/features/ConfirmationStep';
import { DeliveryStep } from '@/features/DeliveryStep';
import { OrderSummary } from '@/features/OrderSummary';
import { PaymentStep } from '@/features/PaymentStep';
import { ProductList } from '@/features/ProductList';
import { ReviewStep } from '@/features/ReviewStep';
import { STEP_HEADING_ID } from '@/features/StepHeader';
import { STEPS, stepIndex, type StepId } from '@/state/checkoutReducer';
import { useCheckout } from '@/state/CheckoutContext';
import styles from './App.module.scss';

function StepContent({ step }: { step: StepId }) {
  switch (step) {
    case 'shop':
      return <ProductList />;
    case 'cart':
      return <CartStep />;
    case 'delivery':
      return <DeliveryStep />;
    case 'review':
      return <ReviewStep />;
    case 'payment':
      return <PaymentStep />;
    case 'done':
      return <ConfirmationStep />;
  }
}

export function App() {
  const { state, dispatch, status, reload, totals } = useCheckout();
  const { step } = state;
  const firstRender = useRef(true);

  // Move focus to the new step's heading so screen-reader and keyboard users land in context.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById(STEP_HEADING_ID)?.focus();
    window.scrollTo?.({ top: 0 });
  }, [step]);

  // Guard: steps after the cart need items; review needs delivery details.
  useEffect(() => {
    if (status !== 'ready') return;
    const needsItems = step === 'delivery' || step === 'review';
    if (needsItems && state.lines.length === 0) dispatch({ type: 'goTo', step: 'cart' });
    else if (step === 'review' && !state.slot) dispatch({ type: 'goTo', step: 'delivery' });
  }, [status, step, state.lines.length, state.slot, dispatch]);

  const showSummary =
    step === 'shop' || step === 'cart' || step === 'delivery' || step === 'review';
  const goTo = (s: StepId) => dispatch({ type: 'goTo', step: s });
  // Once an order exists, earlier steps are locked so the paid amount can't drift.
  const canNavigateBack = state.order === null;

  return (
    <div className={styles.app}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <header className={styles.header}>
        <div className={styles.inner}>
          <h1 className={styles.brand}>
            Kettle &amp; Crumb
            <span className={styles.demoTag}>demo store</span>
          </h1>
          {step !== 'done' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => goTo('cart')}
              disabled={!canNavigateBack}
              aria-label={`Cart, ${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`}
            >
              Cart · {totals.itemCount}
            </Button>
          )}
        </div>
      </header>

      <main id="main" className={styles.inner}>
        {step !== 'done' && (
          <div className={styles.stepper}>
            <Stepper
              steps={[...STEPS]}
              current={stepIndex(step)}
              onStepClick={canNavigateBack ? (i) => goTo(STEPS[i]!.id) : undefined}
            />
          </div>
        )}

        {status === 'loading' && (
          <p role="status" className={styles.loading}>
            Loading the store…
          </p>
        )}
        {status === 'error' && (
          <Alert tone="error" title="We couldn't load the store">
            <Button size="sm" variant="secondary" onClick={reload}>
              Try again
            </Button>
          </Alert>
        )}
        {status === 'ready' && (
          <div className={showSummary ? styles.layout : undefined}>
            <div className={styles.content}>
              <StepContent step={step} />
            </div>
            {showSummary && (
              <div className={styles.aside}>
                <OrderSummary
                  action={
                    step === 'shop' ? (
                      <Button
                        fullWidth
                        disabled={state.lines.length === 0}
                        onClick={() => goTo('cart')}
                      >
                        Go to cart
                      </Button>
                    ) : undefined
                  }
                />
              </div>
            )}
          </div>
        )}
      </main>

      <footer className={styles.footer}>
        <div className={styles.inner}>
          Checkout Kit — an open-source portfolio demo. Fictional store; payments run in test mode
          only.
        </div>
      </footer>
    </div>
  );
}
