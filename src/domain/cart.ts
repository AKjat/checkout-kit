import type { CartLine, Catalog, Paise, Product } from './types';

export const MAX_PER_LINE = 10;

export function maxQuantityFor(product: Product): number {
  return Math.max(0, Math.min(product.stock, MAX_PER_LINE));
}

export function clampQuantity(quantity: number, product: Product): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(Math.max(Math.trunc(quantity), 1), maxQuantityFor(product));
}

export function addItem(lines: CartLine[], product: Product, quantity = 1): CartLine[] {
  if (maxQuantityFor(product) === 0) return lines;
  const existing = lines.find((l) => l.productId === product.id);
  if (!existing) {
    return [...lines, { productId: product.id, quantity: clampQuantity(quantity, product) }];
  }
  return lines.map((l) =>
    l.productId === product.id
      ? { ...l, quantity: clampQuantity(l.quantity + quantity, product) }
      : l,
  );
}

export function setQuantity(lines: CartLine[], product: Product, quantity: number): CartLine[] {
  if (quantity <= 0) return removeItem(lines, product.id);
  return lines.map((l) =>
    l.productId === product.id ? { ...l, quantity: clampQuantity(quantity, product) } : l,
  );
}

export function removeItem(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((l) => l.productId !== productId);
}

export function lineTotal(line: CartLine, catalog: Catalog): Paise {
  const product = catalog[line.productId];
  return product ? product.price * line.quantity : 0;
}

export function subtotal(lines: CartLine[], catalog: Catalog): Paise {
  return lines.reduce((sum, line) => sum + lineTotal(line, catalog), 0);
}

export function itemCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

/** Drops lines whose product no longer exists (e.g. stale localStorage). */
export function sanitiseLines(lines: CartLine[], catalog: Catalog): CartLine[] {
  return lines.flatMap((line) => {
    const product = catalog[line.productId];
    if (!product || maxQuantityFor(product) === 0) return [];
    return [{ productId: line.productId, quantity: clampQuantity(line.quantity, product) }];
  });
}
