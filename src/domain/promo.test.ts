import { catalog } from '@/test/fixtures';
import { applyCode, evaluatePromo, type PromoRule } from './promo';

const rules: PromoRule[] = [
  { code: 'TEN', kind: 'percent', percent: 10, description: '' },
  { code: 'CAPPED', kind: 'percent', percent: 50, maxDiscount: 10000, description: '' },
  { code: 'FLAT100', kind: 'flat', amount: 10000, minSubtotal: 100000, description: '' },
  { code: 'HUGE', kind: 'flat', amount: 999999, description: '' },
  { code: 'BOGO', kind: 'bogo', productIds: ['cookie'], description: '' },
  { code: 'OLD', kind: 'percent', percent: 20, expiresAt: '2024-01-01T00:00:00Z', description: '' },
];

const now = new Date('2026-06-01T10:00:00Z');
const lines = (...pairs: [string, number][]) =>
  pairs.map(([productId, quantity]) => ({ productId, quantity }));

describe('promo rules', () => {
  it('applies a percentage discount, rounded to the nearest paisa', () => {
    const result = applyCode('ten', rules, lines(['tea', 1], ['cookie', 1]), catalog, now);
    expect(result).toMatchObject({ ok: true, code: 'TEN', discount: 6300 });
  });

  it('caps a percentage discount at maxDiscount', () => {
    const result = applyCode('CAPPED', rules, lines(['mug', 1]), catalog, now);
    expect(result).toMatchObject({ ok: true, discount: 10000 });
  });

  it('applies a flat discount when the minimum order is met', () => {
    const result = applyCode('FLAT100', rules, lines(['mug', 2]), catalog, now);
    expect(result).toMatchObject({ ok: true, discount: 10000 });
  });

  it('rejects a flat discount below the minimum order and says how much is missing', () => {
    const result = applyCode('FLAT100', rules, lines(['tea', 1]), catalog, now);
    expect(result).toMatchObject({ ok: false, reason: 'MIN_SUBTOTAL' });
    expect(result.message).toContain('Add ₹550 more');
  });

  it('never discounts more than the subtotal', () => {
    const result = applyCode('HUGE', rules, lines(['cookie', 1]), catalog, now);
    expect(result).toMatchObject({ ok: true, discount: 18000 });
  });

  it('gives every second eligible unit free for buy-one-get-one', () => {
    expect(applyCode('BOGO', rules, lines(['cookie', 2]), catalog, now)).toMatchObject({
      ok: true,
      discount: 18000,
    });
    // 5 cookies -> 2 free; tea is not eligible
    expect(applyCode('BOGO', rules, lines(['cookie', 5], ['tea', 2]), catalog, now)).toMatchObject({
      ok: true,
      discount: 36000,
    });
  });

  it('rejects buy-one-get-one when there is no eligible pair', () => {
    expect(applyCode('BOGO', rules, lines(['cookie', 1], ['tea', 4]), catalog, now)).toMatchObject({
      ok: false,
      reason: 'NOT_APPLICABLE',
    });
  });

  it('rejects expired codes', () => {
    expect(applyCode('OLD', rules, lines(['tea', 1]), catalog, now)).toMatchObject({
      ok: false,
      reason: 'EXPIRED',
    });
  });

  it('rejects unknown codes and empty input', () => {
    expect(applyCode(' nope ', rules, lines(['tea', 1]), catalog, now)).toMatchObject({
      ok: false,
      code: 'NOPE',
      reason: 'UNKNOWN_CODE',
    });
    expect(applyCode('   ', rules, lines(['tea', 1]), catalog, now).message).toBe(
      'Enter a promo code.',
    );
  });

  it('rejects any code on an empty cart', () => {
    expect(evaluatePromo(rules[0]!, [], catalog, now)).toMatchObject({
      ok: false,
      reason: 'EMPTY_CART',
    });
  });
});
