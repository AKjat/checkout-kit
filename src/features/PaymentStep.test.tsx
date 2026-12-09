import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Order } from '@/api/mockApi';
import { emptyAddress } from '@/domain/validation';
import { renderApp } from '@/test/renderWithCheckout';

jest.mock('@/payment/demoGateway', () => ({
  simulatePayment: (succeed: boolean) =>
    Promise.resolve(
      succeed
        ? { status: 'success', paymentId: 'pay_test_123' }
        : { status: 'failed', reason: 'The bank declined this test payment.' },
    ),
}));

jest.mock('@/api/mockApi', () => {
  const actual = jest.requireActual('@/api/mockApi');
  return {
    ...actual,
    markOrderPaid: (id: string, paymentId: string) =>
      Promise.resolve({ ...order, id, paymentId, status: 'paid' }),
  };
});

const order: Order = {
  id: 'ck_test',
  createdAt: '2026-06-01T08:00:00.000Z',
  status: 'awaiting_payment',
  lines: [{ productId: 'masala-chai', quantity: 1 }],
  address: { ...emptyAddress, fullName: 'Asha Rao', phone: '9876543210' },
  slot: { date: '2026-06-01', windowId: 'evening' },
  promoCode: null,
  amount: 47700,
};

describe('Payment step (demo gateway)', () => {
  it('shows a recoverable error when the payment is declined', async () => {
    renderApp({ step: 'payment', lines: order.lines, order });
    await userEvent.click(
      await screen.findByRole('button', { name: 'Simulate a declined payment' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('you can try again');
    expect(screen.getByRole('button', { name: /simulate success/ })).toBeEnabled();
  });

  it('confirms the order after a successful payment', async () => {
    renderApp({ step: 'payment', lines: order.lines, order });
    await userEvent.click(
      await screen.findByRole('button', { name: 'Pay ₹477 (simulate success)' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Thank you! Your order is confirmed.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('pay_test_123')).toBeInTheDocument();
  });
});
