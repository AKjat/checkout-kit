import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const meta = {
  title: 'UI/Input',
  component: Input,
  args: { label: 'City', placeholder: 'e.g. Pune' },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}>{Story()}</div>],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithHint: Story = {
  args: { label: 'Mobile number', hint: '10 digits, for delivery updates' },
};
export const WithError: Story = {
  args: { label: 'PIN code', defaultValue: '4110', error: 'Enter a 6-digit PIN code.' },
};
export const Optional: Story = { args: { label: 'Landmark or area', optional: true } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Bengaluru' } };
