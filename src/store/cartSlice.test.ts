import { describe, expect, it } from 'vitest';
import { makeProduct } from '../test/fixtures';
import { loadProducts } from './productsSlice';
import {
  cartReducer,
  initialCartState,
  itemAdded,
  itemRemoved,
  MAX_QUANTITY,
  quantityChanged,
  selectCartCount,
  selectQuantityById,
  type CartState,
} from './cartSlice';

const withItems = (quantities: Record<number, number>): CartState => ({ quantities });

describe('cartReducer', () => {
  it('starts with an empty cart', () => {
    expect(cartReducer(undefined, { type: 'unknown' })).toEqual({ quantities: {} });
  });

  it('adds a new product with quantity 1', () => {
    expect(cartReducer(initialCartState, itemAdded(5))).toEqual({ quantities: { 5: 1 } });
  });

  it('increments the quantity of a product already in the cart', () => {
    expect(cartReducer(withItems({ 5: 2 }), itemAdded(5))).toEqual({ quantities: { 5: 3 } });
  });

  it('does not exceed the maximum quantity', () => {
    const state = cartReducer(withItems({ 5: MAX_QUANTITY }), itemAdded(5));
    expect(state.quantities[5]).toBe(MAX_QUANTITY);
  });

  it('removes a product', () => {
    expect(cartReducer(withItems({ 5: 2, 6: 1 }), itemRemoved(5))).toEqual({
      quantities: { 6: 1 },
    });
  });

  it('returns the same reference when removing a product that is not in the cart', () => {
    const state = withItems({ 6: 1 });
    expect(cartReducer(state, itemRemoved(5))).toBe(state);
  });

  it('returns the same reference when the quantity is already at the maximum', () => {
    const state = withItems({ 5: MAX_QUANTITY });
    expect(cartReducer(state, itemAdded(5))).toBe(state);
  });
});

describe('cartReducer quantityChanged', () => {
  it('sets the quantity', () => {
    expect(cartReducer(withItems({ 5: 1 }), quantityChanged({ id: 5, quantity: 4 }))).toEqual({
      quantities: { 5: 4 },
    });
  });

  it.each([0, -3])('removes the product when the quantity is %i', (quantity) => {
    expect(cartReducer(withItems({ 5: 2 }), quantityChanged({ id: 5, quantity }))).toEqual({
      quantities: {},
    });
  });

  it.each([1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'ignores the non-integer quantity %s',
    (quantity) => {
      const state = withItems({ 5: 2 });
      expect(cartReducer(state, quantityChanged({ id: 5, quantity }))).toBe(state);
    },
  );

  it('returns the same reference when the quantity does not change', () => {
    const state = withItems({ 5: 2 });
    expect(cartReducer(state, quantityChanged({ id: 5, quantity: 2 }))).toBe(state);
  });

  it('caps the quantity at the maximum', () => {
    const state = cartReducer(withItems({ 5: 1 }), quantityChanged({ id: 5, quantity: 1000 }));
    expect(state.quantities[5]).toBe(MAX_QUANTITY);
  });
});

describe('cart selectors', () => {
  const state = { cart: withItems({ 5: 2, 7: 3 }) };

  it('selectQuantityById returns the quantity or 0', () => {
    expect(selectQuantityById(state, 5)).toBe(2);
    expect(selectQuantityById(state, 99)).toBe(0);
  });

  it('selectCartCount sums all quantities', () => {
    expect(selectCartCount(state)).toBe(5);
    expect(selectCartCount({ cart: initialCartState })).toBe(0);
  });
});

const loaded = (ids: number[]) =>
  loadProducts.fulfilled(
    ids.map((id) => makeProduct({ id })),
    'request-id',
  );

describe('cartReducer after the products are loaded', () => {
  it('removes cart items whose product no longer exists', () => {
    const state = cartReducer(withItems({ 5: 1, 99: 2 }), loaded([5, 6]));

    expect(state).toEqual({ quantities: { 5: 1 } });
  });

  it('keeps the same reference when every cart item is a known product', () => {
    const state = withItems({ 5: 1, 6: 2 });

    expect(cartReducer(state, loaded([5, 6, 7]))).toBe(state);
  });
});
