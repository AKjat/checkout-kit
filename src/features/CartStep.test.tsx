import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '@/test/renderWithCheckout';

const summary = () => within(screen.getByRole('complementary', { name: 'Order summary' }));

describe('Cart step', () => {
  it('updates line totals and the order summary when quantities change', async () => {
    renderApp({ step: 'cart', lines: [{ productId: 'masala-chai', quantity: 1 }] });

    await screen.findByRole('heading', { name: 'Your cart' });
    expect(screen.getByTestId('line-total-masala-chai')).toHaveTextContent('₹399');
    expect(summary().getByText('₹49')).toBeInTheDocument(); // delivery fee below ₹999

    await userEvent.click(
      screen.getByRole('button', { name: 'Increase quantity of Masala Chai Blend' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Increase quantity of Masala Chai Blend' }),
    );

    expect(screen.getByTestId('line-total-masala-chai')).toHaveTextContent('₹1,197');
    expect(summary().getByText('Free')).toBeInTheDocument();
    expect(summary().getByText('Subtotal (3 items)')).toBeInTheDocument();
  });

  it('removes a line and shows the empty state', async () => {
    renderApp({ step: 'cart', lines: [{ productId: 'stoneware-mug', quantity: 1 }] });
    await userEvent.click(await screen.findByRole('button', { name: 'Remove Stoneware Mug' }));
    expect(screen.getByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument();
  });

  it('applies a valid promo code and shows the saving', async () => {
    renderApp({ step: 'cart', lines: [{ productId: 'stoneware-mug', quantity: 2 }] });
    await userEvent.type(await screen.findByLabelText('Promo code'), 'flat150');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(await screen.findByText('FLAT150 applied: you save ₹150.')).toBeInTheDocument();
    expect(summary().getByText('−₹150')).toBeInTheDocument();
    expect(summary().getByText('₹1,148')).toBeInTheDocument(); // 1,298 − 150, free delivery
  });

  it('explains why a promo code was rejected', async () => {
    renderApp({ step: 'cart', lines: [{ productId: 'masala-chai', quantity: 1 }] });
    await userEvent.type(await screen.findByLabelText('Promo code'), 'FLAT150');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));

    const input = screen.getByLabelText('Promo code');
    expect(await screen.findByText(/Add ₹600 more to use FLAT150/)).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('warns when a cart change invalidates an applied code', async () => {
    renderApp({ step: 'cart', lines: [{ productId: 'almond-biscotti', quantity: 2 }] });
    await userEvent.type(await screen.findByLabelText('Promo code'), 'SNACKBOGO');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('SNACKBOGO applied: you save ₹220.')).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Decrease quantity of Almond Biscotti' }),
    );
    expect(screen.getByText('SNACKBOGO no longer applies')).toBeInTheDocument();
    expect(summary().queryByText(/Promo/)).not.toBeInTheDocument();
  });
});
