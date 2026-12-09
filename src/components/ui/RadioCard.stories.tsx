import type { Meta, StoryObj } from '@storybook/react';
import { RadioCard } from './RadioCard';

const meta = {
  title: 'UI/RadioCard',
  component: RadioCard,
  args: { name: 'slot', label: '9 am – 12 pm', description: 'No extra charge' },
  decorators: [(Story) => <div style={{ maxWidth: 240 }}>{Story()}</div>],
} satisfies Meta<typeof RadioCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const Disabled: Story = { args: { disabled: true, description: 'Fully booked' } };

export const Group: Story = {
  render: () => (
    <fieldset style={{ border: 0, padding: 0, display: 'grid', gap: 12 }}>
      <legend>Time slot</legend>
      <RadioCard name="g" label="9 am – 12 pm" description="No extra charge" defaultChecked />
      <RadioCard name="g" label="12 pm – 3 pm" description="Fully booked" disabled />
      <RadioCard name="g" label="6 pm – 9 pm" description="+₹29 peak slot" />
    </fieldset>
  ),
};
