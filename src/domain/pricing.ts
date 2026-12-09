import { itemCount, subtotal } from './cart';
import { applyCode, type PromoResult, type PromoRule } from './promo';
import type { CartLine, Catalog, DeliveryDay, Paise, SelectedSlot } from './types';

export const DELIVERY_FEE: Paise = 4900;
export const FREE_DELIVERY_THRESHOLD: Paise = 99900;

export interface Totals {
  itemCount: number;
  subtotal: Paise;
  discount: Paise;
  delivery: Paise;
  slotSurcharge: Paise;
  total: Paise;
  promo: PromoResult | null;
  /** How much more the customer must spend to unlock free delivery (0 when unlocked). */
  freeDeliveryGap: Paise;
}

export function findWindow(days: DeliveryDay[], slot: SelectedSlot | null) {
  if (!slot) return undefined;
  return days.find((d) => d.date === slot.date)?.windows.find((w) => w.id === slot.windowId);
}

export function computeTotals(input: {
  lines: CartLine[];
  catalog: Catalog;
  promoCode?: string | null;
  rules: PromoRule[];
  slotSurcharge?: Paise;
  now?: Date;
}): Totals {
  const { lines, catalog, promoCode, rules, slotSurcharge = 0, now } = input;
  const sub = subtotal(lines, catalog);
  const promo = promoCode ? applyCode(promoCode, rules, lines, catalog, now) : null;
  const discount = promo?.ok ? promo.discount : 0;
  const afterDiscount = sub - discount;

  const qualifiesForFree = afterDiscount >= FREE_DELIVERY_THRESHOLD;
  const delivery = sub === 0 || qualifiesForFree ? 0 : DELIVERY_FEE;
  const surcharge = sub === 0 ? 0 : slotSurcharge;

  return {
    itemCount: itemCount(lines),
    subtotal: sub,
    discount,
    delivery,
    slotSurcharge: surcharge,
    total: afterDiscount + delivery + surcharge,
    promo,
    freeDeliveryGap: sub === 0 || qualifiesForFree ? 0 : FREE_DELIVERY_THRESHOLD - afterDiscount,
  };
}
