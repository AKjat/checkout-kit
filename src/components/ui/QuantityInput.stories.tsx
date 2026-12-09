import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { QuantityInput } from './QuantityInput';

const meta = {
  title: 'UI/QuantityInput',
  component: QuantityInput,
  args: { value: 1, max: 5, itemName: 'Stoneware Mug', onChange: () => {} },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <QuantityInput {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof QuantityInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AtMaximum: Story = { args: { value: 5 } };
export const Disabled: Story = { args: { disabled: true } };
