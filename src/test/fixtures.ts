import type { Catalog, Product } from '@/domain/types';

export const product = (overrides: Partial<Product> & Pick<Product, 'id'>): Product => ({
  name: overrides.id,
  description: '',
  price: 10000,
  category: 'tea',
  stock: 10,
  swatch: '#eee',
  emoji: '•',
  ...overrides,
});

export const tea = product({ id: 'tea', name: 'Tea', price: 45000 });
export const mug = product({ id: 'mug', name: 'Mug', price: 65000, category: 'gear', stock: 3 });
export const cookie = product({ id: 'cookie', name: 'Cookie', price: 18000, category: 'snacks' });
export const soldOut = product({ id: 'gone', name: 'Gone', price: 5000, stock: 0 });

export const catalog: Catalog = Object.fromEntries(
  [tea, mug, cookie, soldOut].map((p) => [p.id, p]),
);
