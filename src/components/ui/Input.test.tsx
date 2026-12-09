import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';

describe('Input', () => {
  it('is labelled and accepts typing', async () => {
    render(<Input label="City" />);
    const input = screen.getByLabelText('City');
    await userEvent.type(input, 'Pune');
    expect(input).toHaveValue('Pune');
  });

  it('links hint and error text through aria-describedby', () => {
    render(<Input label="PIN code" hint="6 digits" error="Enter a 6-digit PIN code." />);
    const input = screen.getByLabelText('PIN code');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('6 digits Enter a 6-digit PIN code.');
  });

  it('marks optional fields in the label', () => {
    render(<Input label="Landmark" optional />);
    expect(screen.getByLabelText('Landmark (optional)')).toBeInTheDocument();
  });
});
