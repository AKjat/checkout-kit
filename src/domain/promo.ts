import { subtotal } from './cart';
import { formatINR } from './money';
import type { CartLine, Catalog, Paise } from './types';

interface BaseRule {
  code: string;
  description: string;
  /** Minimum cart subtotal (before discount) for the code to apply. */
  minSubtotal?: Paise;
  /** ISO date-time after which the code stops working. */
  expiresAt?: string;
}

export interface PercentRule extends BaseRule {
  kind: 'percent';
  percent: number;
  /** Upper bound on the discount, if any. */
  maxDiscount?: Paise;
}

export interface FlatRule extends BaseRule {
  kind: 'flat';
  amount: Paise;
}

export interface BogoRule extends BaseRule {
  kind: 'bogo';
  /** Products where every second unit is free. */
  productIds: string[];
}

export type PromoRule = PercentRule | FlatRule | BogoRule;

export type PromoFailure =
  'UNKNOWN_CODE' | 'EXPIRED' | 'MIN_SUBTOTAL' | 'NOT_APPLICABLE' | 'EMPTY_CART';

export type PromoResult =
  | { ok: true; code: string; discount: Paise; message: string }
  | { ok: false; code: string; reason: PromoFailure; message: string };

export const normaliseCode = (code: string): string => code.trim().toUpperCase();

export function findRule(code: string, rules: PromoRule[]): PromoRule | undefined {
  const wanted = normaliseCode(code);
  return rules.find((r) => normaliseCode(r.code) === wanted);
}

function bogoDiscount(rule: BogoRule, lines: CartLine[], catalog: Catalog): Paise {
  return lines.reduce((sum, line) => {
    const product = catalog[line.productId];
    if (!product || !rule.productIds.includes(line.productId)) return sum;
    return sum + Math.floor(line.quantity / 2) * product.price;
  }, 0);
}

export function evaluatePromo(
  rule: PromoRule,
  lines: CartLine[],
  catalog: Catalog,
  now: Date = new Date(),
): PromoResult {
  const code = normaliseCode(rule.code);
  const cartSubtotal = subtotal(lines, catalog);

  if (cartSubtotal === 0) {
    return { ok: false, code, reason: 'EMPTY_CART', message: 'Add something to your cart first.' };
  }
  if (rule.expiresAt && now.getTime() > new Date(rule.expiresAt).getTime()) {
    return { ok: false, code, reason: 'EXPIRED', message: `${code} has expired.` };
  }
  if (rule.minSubtotal !== undefined && cartSubtotal < rule.minSubtotal) {
    const shortBy = rule.minSubtotal - cartSubtotal;
    return {
      ok: false,
      code,
      reason: 'MIN_SUBTOTAL',
      message: `Add ${formatINR(shortBy)} more to use ${code} (minimum order ${formatINR(rule.minSubtotal)}).`,
    };
  }

  let discount: Paise;
  switch (rule.kind) {
    case 'percent': {
      discount = Math.round((cartSubtotal * rule.percent) / 100);
      if (rule.maxDiscount !== undefined) discount = Math.min(discount, rule.maxDiscount);
      break;
    }
    case 'flat':
      discount = rule.amount;
      break;
    case 'bogo': {
      discount = bogoDiscount(rule, lines, catalog);
      if (discount === 0) {
        return {
          ok: false,
          code,
          reason: 'NOT_APPLICABLE',
          message: `${code} needs 2 or more of an eligible item in your cart.`,
        };
      }
      break;
    }
  }

  // A discount can never push the order below zero.
  discount = Math.min(discount, cartSubtotal);
  return { ok: true, code, discount, message: `${code} applied: you save ${formatINR(discount)}.` };
}

export function applyCode(
  code: string,
  rules: PromoRule[],
  lines: CartLine[],
  catalog: Catalog,
  now: Date = new Date(),
): PromoResult {
  const rule = findRule(code, rules);
  if (!rule) {
    const normalised = normaliseCode(code);
    return {
      ok: false,
      code: normalised,
      reason: 'UNKNOWN_CODE',
      message: normalised ? `${normalised} isn't a valid code.` : 'Enter a promo code.',
    };
  }
  return evaluatePromo(rule, lines, catalog, now);
}
