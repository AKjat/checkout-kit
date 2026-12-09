import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { Stepper } from './Stepper';

const meta = {
  title: 'UI/Stepper',
  component: Stepper,
  args: {
    steps: [
      { id: 'shop', label: 'Shop' },
      { id: 'cart', label: 'Cart' },
      { id: 'delivery', label: 'Delivery' },
      { id: 'review', label: 'Review' },
      { id: 'payment', label: 'Payment' },
    ],
    current: 2,
  },
  argTypes: { current: { control: { type: 'range', min: 0, max: 5 } } },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Clickable: Story = { args: { onStepClick: fn() } };
export const FirstStep: Story = { args: { current: 0 } };
