import type { Meta, StoryObj } from '@storybook/react';
import { App } from '@/App';
import { emptyAddress } from '@/domain/validation';
import { CheckoutProvider } from '@/state/CheckoutContext';
import type { CheckoutState } from '@/state/checkoutReducer';

function Demo({ initial }: { initial?: Partial<CheckoutState> }) {
  return (
    <CheckoutProvider persist={false} initial={initial}>
      <App />
    </CheckoutProvider>
  );
}

const meta = {
  title: 'Checkout/Full flow',
  component: Demo,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Shop: Story = {};

export const CartWithItems: Story = {
  args: {
    initial: {
      step: 'cart',
      lines: [
        { productId: 'almond-biscotti', quantity: 2 },
        { productId: 'stoneware-mug', quantity: 1 },
      ],
    },
  },
};

export const CartWithPromo: Story = {
  args: {
    initial: {
      step: 'cart',
      promoCode: 'SNACKBOGO',
      lines: [{ productId: 'almond-biscotti', quantity: 4 }],
    },
  },
};

export const Delivery: Story = {
  args: { initial: { step: 'delivery', lines: [{ productId: 'masala-chai', quantity: 3 }] } },
};

export const Payment: Story = {
  args: {
    initial: {
      step: 'payment',
      lines: [{ productId: 'masala-chai', quantity: 1 }],
      order: {
        id: 'ck_story',
        createdAt: new Date().toISOString(),
        status: 'awaiting_payment',
        lines: [{ productId: 'masala-chai', quantity: 1 }],
        address: { ...emptyAddress, fullName: 'Asha Rao', phone: '9876543210' },
        slot: { date: '2026-06-01', windowId: 'morning' },
        promoCode: null,
        amount: 44800,
      },
    },
  },
};
