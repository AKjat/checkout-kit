import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { QuantityInput } from './QuantityInput';

function Harness({ initial = 1, max = 3 }: { initial?: number; max?: number }) {
  const [value, setValue] = useState(initial);
  return <QuantityInput value={value} onChange={setValue} max={max} itemName="Mug" />;
}

describe('QuantityInput', () => {
  it('increments and decrements within bounds', async () => {
    render(<Harness />);
    const inc = screen.getByRole('button', { name: 'Increase quantity of Mug' });
    const dec = screen.getByRole('button', { name: 'Decrease quantity of Mug' });
    const field = screen.getByRole('spinbutton', { name: 'Quantity of Mug' });

    expect(dec).toBeDisabled();
    await userEvent.click(inc);
    await userEvent.click(inc);
    expect(field).toHaveValue(3);
    expect(inc).toBeDisabled();
    await userEvent.click(dec);
    expect(field).toHaveValue(2);
  });

  it('clamps typed values to the maximum', async () => {
    render(<Harness max={5} />);
    const field = screen.getByRole('spinbutton', { name: 'Quantity of Mug' });
    await userEvent.clear(field);
    await userEvent.type(field, '9');
    expect(field).toHaveValue(5);
  });
});
