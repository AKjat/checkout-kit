import type { Meta, StoryObj } from '@storybook/react';
import { Alert } from './Alert';

const meta = {
  title: 'UI/Alert',
  component: Alert,
  args: { children: 'FLAT150 applied: you save ₹150.', tone: 'success' },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {};
export const Info: Story = {
  args: { tone: 'info', children: 'Payment window closed. Your order is saved.' },
};
export const Warning: Story = {
  args: {
    tone: 'warning',
    title: 'SNACKBOGO no longer applies',
    children: 'Add 2 of an eligible item.',
  },
};
export const Error: Story = {
  args: {
    tone: 'error',
    title: 'Payment failed',
    children: 'The bank declined this test payment.',
  },
};
