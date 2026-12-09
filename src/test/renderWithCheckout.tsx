import { render } from '@testing-library/react';
import { App } from '@/App';
import { CheckoutProvider } from '@/state/CheckoutContext';
import type { CheckoutState } from '@/state/checkoutReducer';

/** Renders the full app with an in-memory provider (no localStorage) and a fixed clock. */
export function renderApp(initial?: Partial<CheckoutState>) {
  return render(
    <CheckoutProvider persist={false} initial={initial} now={new Date(2026, 5, 1, 8, 0)}>
      <App />
    </CheckoutProvider>,
  );
}
