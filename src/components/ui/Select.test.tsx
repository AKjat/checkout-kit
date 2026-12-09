import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from './Select';

describe('Select', () => {
  it('renders options and reports changes', async () => {
    const onChange = jest.fn();
    render(
      <Select
        label="State"
        placeholder="Choose"
        defaultValue=""
        onChange={(e) => onChange(e.target.value)}
        options={[
          { value: 'goa', label: 'Goa' },
          { value: 'kerala', label: 'Kerala' },
        ]}
      />,
    );
    await userEvent.selectOptions(screen.getByLabelText('State'), 'kerala');
    expect(onChange).toHaveBeenCalledWith('kerala');
    expect(screen.getByRole('option', { name: 'Choose' })).toBeDisabled();
  });
});
