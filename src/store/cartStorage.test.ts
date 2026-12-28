import { beforeEach, describe, expect, it, vi } from 'vitest';
import { itemAdded, MAX_QUANTITY } from './cartSlice';
import { CART_STORAGE_KEY, loadCart, parseQuantities, persistCart } from './cartStorage';
import { createAppStore } from './store';
import { loadProducts } from './productsSlice';
import { makeProduct } from '../test/fixtures';

beforeEach(() => {
  localStorage.clear();
});

describe('parseQuantities', () => {
  it('keeps valid entries', () => {
    expect(parseQuantities({ 5: 1, 12: MAX_QUANTITY })).toEqual({ 5: 1, 12: MAX_QUANTITY });
  });

  it.each(['', '0', '-1', '1.5', '1e3', '01', 'abc', '99999999999999999999'])(
    'drops the invalid id %j',
    (key) => {
      expect(parseQuantities({ [key]: 1 })).toEqual({});
    },
  );

  it.each([0, -1, 1.5, MAX_QUANTITY + 1, 5000, '2', null, true, {}])(
    'drops the invalid quantity %j',
    (quantity) => {
      expect(parseQuantities({ 5: quantity })).toEqual({});
    },
  );

  it('keeps the valid entries next to the invalid ones', () => {
    expect(parseQuantities({ 5: 1, 6: 5000, abc: 2 })).toEqual({ 5: 1 });
  });

  it.each([null, undefined, [], [1, 2], 'text', 42, true])(
    'returns an empty cart for the invalid shape %j',
    (value) => {
      expect(parseQuantities(value)).toEqual({});
    },
  );
});

describe('loadCart', () => {
  it('returns an empty cart when nothing is stored', () => {
    expect(loadCart(localStorage)).toEqual({ quantities: {} });
  });

  it('reads the stored quantities', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{"5":1,"7":3}');

    expect(loadCart(localStorage)).toEqual({ quantities: { 5: 1, 7: 3 } });
  });

  it('applies the quantity limit to stored data', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{"5":5000}');

    expect(loadCart(localStorage)).toEqual({ quantities: {} });
  });

  it('returns an empty cart for a broken JSON string', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{"5":');

    expect(loadCart(localStorage)).toEqual({ quantities: {} });
  });

  it('returns an empty cart when the storage cannot be read', () => {
    const brokenStorage = {
      getItem: () => {
        throw new Error('Storage is blocked');
      },
    } as unknown as Storage;

    expect(loadCart(brokenStorage)).toEqual({ quantities: {} });
  });
});

describe('persistCart', () => {
  it('writes only the quantities when the cart changes', () => {
    const store = createAppStore();
    persistCart(store, localStorage);

    store.dispatch(itemAdded(5));

    expect(localStorage.getItem(CART_STORAGE_KEY)).toBe('{"5":1}');
  });

  it('does not write when another slice changes', () => {
    const store = createAppStore();
    persistCart(store, localStorage);
    const setItem = vi.spyOn(Storage.prototype, 'setItem');

    store.dispatch(loadProducts.fulfilled([makeProduct()], 'request-id'));

    expect(setItem).not.toHaveBeenCalled();
  });

  it('does not write when the cart keeps the same reference', () => {
    const store = createAppStore({ cart: { quantities: { 5: MAX_QUANTITY } } });
    persistCart(store, localStorage);
    const setItem = vi.spyOn(Storage.prototype, 'setItem');

    store.dispatch(itemAdded(5));

    expect(setItem).not.toHaveBeenCalled();
  });
});

describe('persistCart lifecycle', () => {
  it('stops writing after unsubscribe', () => {
    const store = createAppStore();
    const unsubscribe = persistCart(store, localStorage);
    unsubscribe();

    store.dispatch(itemAdded(5));

    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
  });

  it('keeps the store working when writing fails', () => {
    const store = createAppStore();
    const failingStorage = {
      setItem: () => {
        throw new Error('Quota exceeded');
      },
    } as unknown as Storage;
    persistCart(store, failingStorage);

    store.dispatch(itemAdded(5));

    expect(store.getState().cart.quantities).toEqual({ 5: 1 });
  });

  it('restores the cart saved by another store', () => {
    const first = createAppStore();
    persistCart(first, localStorage);
    first.dispatch(itemAdded(5));
    first.dispatch(itemAdded(5));

    const second = createAppStore({ cart: loadCart(localStorage) });

    expect(second.getState().cart.quantities).toEqual({ 5: 2 });
  });
});
