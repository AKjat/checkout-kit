import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { Button } from './Button';

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Continue to delivery', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary', children: 'Apply' } };
export const Ghost: Story = { args: { variant: 'ghost', children: '← Back to cart' } };
export const Danger: Story = { args: { variant: 'danger', size: 'sm', children: 'Remove' } };
export const Loading: Story = { args: { loading: true, children: 'Placing order' } };
export const FullWidth: Story = { args: { fullWidth: true, size: 'lg', children: 'Pay ₹1,148' } };
