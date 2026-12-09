import { catalog, cookie, mug, soldOut, tea } from '@/test/fixtures';
import {
  addItem,
  clampQuantity,
  itemCount,
  lineTotal,
  MAX_PER_LINE,
  removeItem,
  sanitiseLines,
  setQuantity,
  subtotal,
} from './cart';

describe('cart maths', () => {
  it('adds a new line and merges repeat adds', () => {
    let lines = addItem([], tea);
    lines = addItem(lines, tea, 2);
    expect(lines).toEqual([{ productId: 'tea', quantity: 3 }]);
  });

  it('caps quantity at stock and at the per-line maximum', () => {
    expect(addItem([], mug, 5)).toEqual([{ productId: 'mug', quantity: 3 }]);
    const plenty = { ...tea, stock: 100 };
    expect(clampQuantity(50, plenty)).toBe(MAX_PER_LINE);
  });

  it('ignores sold-out products', () => {
    expect(addItem([], soldOut)).toEqual([]);
  });

  it('removes the line when quantity is set to zero', () => {
    const lines = addItem([], tea, 2);
    expect(setQuantity(lines, tea, 0)).toEqual([]);
    expect(setQuantity(lines, tea, 4)).toEqual([{ productId: 'tea', quantity: 4 }]);
  });

  it('computes line totals, subtotal and item count in paise', () => {
    const lines = [
      { productId: 'tea', quantity: 2 },
      { productId: 'cookie', quantity: 3 },
    ];
    expect(lineTotal(lines[0]!, catalog)).toBe(90000);
    expect(subtotal(lines, catalog)).toBe(90000 + 54000);
    expect(itemCount(lines)).toBe(5);
  });

  it('treats unknown products as zero rather than throwing', () => {
    expect(lineTotal({ productId: 'nope', quantity: 4 }, catalog)).toBe(0);
  });

  it('removes a line by id', () => {
    const lines = addItem(addItem([], tea), cookie);
    expect(removeItem(lines, 'tea')).toEqual([{ productId: 'cookie', quantity: 1 }]);
  });

  it('sanitises stale stored lines', () => {
    expect(
      sanitiseLines(
        [
          { productId: 'tea', quantity: 99 },
          { productId: 'deleted', quantity: 1 },
          { productId: 'gone', quantity: 1 },
        ],
        catalog,
      ),
    ).toEqual([{ productId: 'tea', quantity: 10 }]);
  });
});
