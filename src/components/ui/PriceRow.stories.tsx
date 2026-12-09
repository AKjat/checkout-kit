import type { Meta, StoryObj } from '@storybook/react';
import { PriceRow } from './PriceRow';

const meta = {
  title: 'UI/PriceRow',
  component: PriceRow,
  args: { label: 'Subtotal (3 items)', amount: 108900 },
  decorators: [(Story) => <dl style={{ maxWidth: 320 }}>{Story()}</dl>],
} satisfies Meta<typeof PriceRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Discount: Story = {
  args: { label: 'Promo FLAT150', amount: 15000, variant: 'discount' },
};
export const FreeDelivery: Story = {
  args: { label: 'Delivery', amount: 0, showFreeWhenZero: true },
};
export const WithNote: Story = {
  args: { label: 'Delivery', amount: 4900, note: 'Add ₹120 more for free delivery' },
};
export const Total: Story = { args: { label: 'Total', amount: 93900, variant: 'total' } };

export const FullSummary: Story = {
  render: () => (
    <>
      <PriceRow label="Subtotal (3 items)" amount={108900} />
      <PriceRow label="Promo SNACKBOGO" amount={22000} variant="discount" />
      <PriceRow label="Delivery" amount={4900} note="Add ₹130 more for free delivery" />
      <PriceRow label="Total" amount={91800} variant="total" />
    </>
  ),
};
