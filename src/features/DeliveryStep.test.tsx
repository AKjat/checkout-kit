import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '@/test/renderWithCheckout';

describe('Delivery step', () => {
  it('blocks progress, lists errors and focuses the first invalid field', async () => {
    renderApp({ step: 'delivery', lines: [{ productId: 'masala-chai', quantity: 1 }] });
    await userEvent.click(await screen.findByRole('button', { name: 'Review order' }));

    expect(screen.getByRole('alert')).toHaveTextContent('7 fields need attention.');
    expect(screen.getByLabelText('Full name')).toHaveFocus();
    expect(screen.getByText('Choose a delivery slot.')).toBeInTheDocument();
  });

  it('disables fully booked slots', async () => {
    renderApp({ step: 'delivery', lines: [{ productId: 'masala-chai', quantity: 1 }] });
    // 1 June 2026 is an odd date, so the mock API books out the afternoon window.
    const booked = await screen.findByRole('radio', { name: /12 pm – 3 pm/ });
    expect(booked).toBeDisabled();
  });

  it('moves to review with a valid address and slot', async () => {
    renderApp({ step: 'delivery', lines: [{ productId: 'masala-chai', quantity: 1 }] });
    await userEvent.type(await screen.findByLabelText('Full name'), 'Asha Rao');
    await userEvent.type(screen.getByLabelText(/Mobile number/), '9876543210');
    await userEvent.type(screen.getByLabelText('Flat, house no., street'), '12 Lake View Road');
    await userEvent.type(screen.getByLabelText('City'), 'Pune');
    await userEvent.selectOptions(screen.getByLabelText('State'), 'Maharashtra');
    await userEvent.type(screen.getByLabelText('PIN code'), '411001');
    await userEvent.click(screen.getByRole('radio', { name: /6 pm – 9 pm/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Review order' }));

    expect(await screen.findByRole('heading', { name: 'Review your order' })).toHaveFocus();
    expect(screen.getByText(/12 Lake View Road/)).toBeInTheDocument();
    expect(screen.getByText('Evening slot')).toBeInTheDocument(); // ₹29 peak surcharge row
  });
});
