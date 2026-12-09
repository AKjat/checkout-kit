import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Stepper } from './Stepper';

const steps = [
  { id: 'a', label: 'Cart' },
  { id: 'b', label: 'Delivery' },
  { id: 'c', label: 'Payment' },
];

describe('Stepper', () => {
  it('marks the current step with aria-current', () => {
    render(<Stepper steps={steps} current={1} />);
    expect(screen.getByText('Delivery').closest('[aria-current]')).toHaveAttribute(
      'aria-current',
      'step',
    );
  });

  it('lets users jump back to completed steps only', async () => {
    const onStepClick = jest.fn();
    render(<Stepper steps={steps} current={1} onStepClick={onStepClick} />);
    await userEvent.click(screen.getByRole('button', { name: /Cart \(completed\)/ }));
    expect(onStepClick).toHaveBeenCalledWith(0);
    expect(screen.queryByRole('button', { name: /Payment/ })).not.toBeInTheDocument();
  });

  it('renders no buttons when navigation is not allowed', () => {
    render(<Stepper steps={steps} current={2} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});
