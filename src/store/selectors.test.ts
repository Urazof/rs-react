import { describe, expect, it } from 'vitest';
import { makeProduct } from '../test/fixtures';
import type { Product } from '../api/products';
import type { CartState } from './cartSlice';
import type { ProductsState } from './productsSlice';
import { selectCartTotalCents, selectDisplayTotalCents } from './selectors';

function makeState(
  quantities: Record<number, number>,
  products: Product[],
  status: ProductsState['status'] = 'succeeded',
) {
  const cart: CartState = { quantities };
  const items: ProductsState['items'] = {};
  for (const product of products) {
    items[product.id] = product;
  }
  const productsState: ProductsState = {
    items,
    ids: products.map((product) => product.id),
    status,
    error: null,
    currentRequestId: null,
  };
  return { cart, products: productsState };
}

describe('selectCartTotalCents', () => {
  it('is 0 for an empty cart', () => {
    expect(selectCartTotalCents(makeState({}, [makeProduct()]))).toBe(0);
  });

  it('sums price times quantity in cents', () => {
    const state = makeState({ 1: 2, 2: 1 }, [
      makeProduct({ id: 1, price: 19.99 }),
      makeProduct({ id: 2, price: 5.01 }),
    ]);

    expect(selectCartTotalCents(state)).toBe(4499);
  });

  it('does not accumulate floating point errors', () => {
    const state = makeState({ 1: 1, 2: 1 }, [
      makeProduct({ id: 1, price: 0.1 }),
      makeProduct({ id: 2, price: 0.2 }),
    ]);

    expect(selectCartTotalCents(state)).toBe(30);
  });

  it('skips cart items whose product is not loaded', () => {
    const state = makeState({ 1: 1, 99: 5 }, [makeProduct({ id: 1, price: 10 })]);

    expect(selectCartTotalCents(state)).toBe(1000);
  });

  it('returns the same result for an unchanged state', () => {
    const state = makeState({ 1: 1 }, [makeProduct({ id: 1, price: 10 })]);

    expect(selectCartTotalCents(state)).toBe(selectCartTotalCents(state));
  });
});

describe('selectDisplayTotalCents', () => {
  const products = [makeProduct({ id: 1, price: 10 })];

  it('returns the total once the products are loaded', () => {
    expect(selectDisplayTotalCents(makeState({ 1: 2 }, products, 'succeeded'))).toBe(2000);
  });

  it.each(['idle', 'loading', 'failed'] as const)(
    'returns null while the status is %s',
    (status) => {
      expect(selectDisplayTotalCents(makeState({ 1: 2 }, products, status))).toBeNull();
    },
  );
});
