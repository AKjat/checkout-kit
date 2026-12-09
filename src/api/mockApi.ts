import { env } from '@/config/env';
import { PRODUCTS } from '@/data/products';
import { PROMO_RULES } from '@/data/promos';
import { generateDeliveryDays } from '@/domain/delivery';
import { applyCode, type PromoResult, type PromoRule } from '@/domain/promo';
import type {
  Address,
  CartLine,
  Catalog,
  DeliveryDay,
  Paise,
  Product,
  SelectedSlot,
} from '@/domain/types';

/**
 * A tiny in-memory "backend". Every call is async and goes through `delay` so the UI has
 * real loading states, and so swapping in fetch() later changes nothing for callers.
 */
let latency = env.mockLatencyMs;
export const setMockLatency = (ms: number) => {
  latency = ms;
};

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), latency));

export const toCatalog = (products: Product[]): Catalog =>
  Object.fromEntries(products.map((p) => [p.id, p]));

export function fetchProducts(): Promise<Product[]> {
  return delay(PRODUCTS.map((p) => ({ ...p })));
}

export function fetchPromoRules(): Promise<PromoRule[]> {
  return delay(PROMO_RULES);
}

export function validatePromo(
  code: string,
  lines: CartLine[],
  catalog: Catalog,
): Promise<PromoResult> {
  return delay(applyCode(code, PROMO_RULES, lines, catalog));
}

/** Deterministic "booked out" windows so the demo always shows a disabled option. */
const isFull = (date: string, windowId: string) =>
  windowId === 'afternoon' && Number(date.slice(-2)) % 2 === 1;

export function fetchDeliveryDays(now: Date = new Date()): Promise<DeliveryDay[]> {
  return delay(generateDeliveryDays(now, 3, isFull));
}

export interface OrderDraft {
  lines: CartLine[];
  address: Address;
  slot: SelectedSlot;
  promoCode: string | null;
  amount: Paise;
}

export interface Order extends OrderDraft {
  id: string;
  createdAt: string;
  status: 'awaiting_payment' | 'paid' | 'payment_failed';
  paymentId?: string;
}

const orders = new Map<string, Order>();

export function createOrder(draft: OrderDraft): Promise<Order> {
  if (draft.amount <= 0) return Promise.reject(new Error('Order amount must be positive.'));
  const id = `ck_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const order: Order = {
    ...draft,
    id,
    createdAt: new Date().toISOString(),
    status: 'awaiting_payment',
  };
  orders.set(id, order);
  return delay({ ...order });
}

export function markOrderPaid(orderId: string, paymentId: string): Promise<Order> {
  const order = orders.get(orderId);
  if (!order) return Promise.reject(new Error(`Unknown order ${orderId}`));
  const updated: Order = { ...order, status: 'paid', paymentId };
  orders.set(orderId, updated);
  return delay({ ...updated });
}
