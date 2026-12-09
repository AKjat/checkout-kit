import type { Order } from '@/api/mockApi';
import { addItem, removeItem, setQuantity } from '@/domain/cart';
import { emptyAddress } from '@/domain/validation';
import type { Address, CartLine, Product, SelectedSlot } from '@/domain/types';

export const STEPS = [
  { id: 'shop', label: 'Shop' },
  { id: 'cart', label: 'Cart' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'review', label: 'Review' },
  { id: 'payment', label: 'Payment' },
] as const;

export type StepId = (typeof STEPS)[number]['id'] | 'done';

export interface CheckoutState {
  step: StepId;
  lines: CartLine[];
  promoCode: string | null;
  address: Address;
  slot: SelectedSlot | null;
  order: Order | null;
}

export type CheckoutAction =
  | { type: 'add'; product: Product; quantity?: number }
  | { type: 'setQuantity'; product: Product; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'applyPromo'; code: string }
  | { type: 'removePromo' }
  | { type: 'setAddress'; address: Address }
  | { type: 'setSlot'; slot: SelectedSlot | null }
  | { type: 'goTo'; step: StepId }
  | { type: 'orderCreated'; order: Order }
  | { type: 'orderPaid'; order: Order }
  | { type: 'hydrate'; lines: CartLine[]; promoCode: string | null }
  | { type: 'reset' };

export const initialState: CheckoutState = {
  step: 'shop',
  lines: [],
  promoCode: null,
  address: emptyAddress,
  slot: null,
  order: null,
};

export function checkoutReducer(state: CheckoutState, action: CheckoutAction): CheckoutState {
  switch (action.type) {
    case 'add':
      return { ...state, lines: addItem(state.lines, action.product, action.quantity) };
    case 'setQuantity':
      return { ...state, lines: setQuantity(state.lines, action.product, action.quantity) };
    case 'remove':
      return { ...state, lines: removeItem(state.lines, action.productId) };
    case 'applyPromo':
      return { ...state, promoCode: action.code };
    case 'removePromo':
      return { ...state, promoCode: null };
    case 'setAddress':
      return { ...state, address: action.address };
    case 'setSlot':
      return { ...state, slot: action.slot };
    case 'goTo':
      return { ...state, step: action.step };
    case 'orderCreated':
      return { ...state, order: action.order, step: 'payment' };
    case 'orderPaid':
      return { ...state, order: action.order, step: 'done' };
    case 'hydrate':
      return { ...state, lines: action.lines, promoCode: action.promoCode };
    case 'reset':
      return { ...initialState };
  }
}

export const stepIndex = (step: StepId): number =>
  step === 'done' ? STEPS.length : STEPS.findIndex((s) => s.id === step);
