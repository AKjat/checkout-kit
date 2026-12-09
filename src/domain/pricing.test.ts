import { catalog } from '@/test/fixtures';
import { computeTotals, DELIVERY_FEE, findWindow } from './pricing';
import type { PromoRule } from './promo';

const rules: PromoRule[] = [
  { code: 'FLAT100', kind: 'flat', amount: 10000, description: '' },
  { code: 'MIN2000', kind: 'flat', amount: 10000, minSubtotal: 200000, description: '' },
];

describe('computeTotals', () => {
  it('returns zeros for an empty cart', () => {
    const totals = computeTotals({ lines: [], catalog, rules });
    expect(totals).toMatchObject({
      subtotal: 0,
      delivery: 0,
      total: 0,
      itemCount: 0,
      freeDeliveryGap: 0,
    });
  });

  it('charges delivery below the free-delivery threshold and reports the gap', () => {
    const totals = computeTotals({ lines: [{ productId: 'tea', quantity: 1 }], catalog, rules });
    expect(totals.delivery).toBe(DELIVERY_FEE);
    expect(totals.total).toBe(45000 + DELIVERY_FEE);
    expect(totals.freeDeliveryGap).toBe(99900 - 45000);
  });

  it('waives delivery once the discounted subtotal reaches the threshold', () => {
    const totals = computeTotals({ lines: [{ productId: 'mug', quantity: 2 }], catalog, rules });
    expect(totals.delivery).toBe(0);
    expect(totals.total).toBe(130000);
  });

  it('checks the free-delivery threshold after the discount', () => {
    // ₹1,080 subtotal qualifies on its own, but ₹1,080 − ₹100 = ₹980 does not.
    const lines = [
      { productId: 'tea', quantity: 2 },
      { productId: 'cookie', quantity: 1 },
    ];
    expect(computeTotals({ lines, catalog, rules }).delivery).toBe(0);
    const withPromo = computeTotals({ lines, catalog, rules, promoCode: 'FLAT100' });
    expect(withPromo).toMatchObject({ subtotal: 108000, discount: 10000, delivery: DELIVERY_FEE });
    expect(withPromo.total).toBe(98000 + DELIVERY_FEE);
  });

  it('ignores a promo that no longer applies after the cart changes', () => {
    const totals = computeTotals({
      lines: [{ productId: 'tea', quantity: 1 }],
      catalog,
      rules,
      promoCode: 'MIN2000',
    });
    expect(totals.discount).toBe(0);
    expect(totals.promo).toMatchObject({ ok: false, reason: 'MIN_SUBTOTAL' });
  });

  it('adds a slot surcharge', () => {
    const totals = computeTotals({
      lines: [{ productId: 'mug', quantity: 2 }],
      catalog,
      rules,
      slotSurcharge: 2900,
    });
    expect(totals.total).toBe(130000 + 2900);
  });
});

describe('findWindow', () => {
  const days = [
    {
      date: '2026-01-01',
      label: '',
      windows: [{ id: 'a', label: '', surcharge: 5, available: true }],
    },
  ];
  it('finds the selected window', () => {
    expect(findWindow(days, { date: '2026-01-01', windowId: 'a' })?.surcharge).toBe(5);
    expect(findWindow(days, { date: '2026-01-02', windowId: 'a' })).toBeUndefined();
    expect(findWindow(days, null)).toBeUndefined();
  });
});
