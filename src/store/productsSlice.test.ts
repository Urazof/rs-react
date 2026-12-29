import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';
import { jsonResponse, makeProduct, stubFetch } from '../test/fixtures';
import {
  initialProductsState,
  loadProducts,
  productsReducer,
  selectProductById,
  selectProductIds,
  selectProductsError,
  selectProductsStatus,
  type ProductsState,
} from './productsSlice';

const first = makeProduct({ id: 3, title: 'First' });
const second = makeProduct({ id: 1, title: 'Second' });

describe('productsReducer', () => {
  it('starts idle and empty', () => {
    expect(productsReducer(undefined, { type: 'unknown' })).toEqual(initialProductsState);
  });

  it('sets loading and clears the previous error on pending', () => {
    const failed: ProductsState = { ...initialProductsState, status: 'failed', error: 'boom' };

    const state = productsReducer(failed, loadProducts.pending('request-id'));

    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();
  });

  it('stores products in the response order on fulfilled', () => {
    const state = productsReducer(
      initialProductsState,
      loadProducts.fulfilled([first, second], 'request-id'),
    );

    expect(state.status).toBe('succeeded');
    expect(state.ids).toEqual([3, 1]);
    expect(state.items).toEqual({ 3: first, 1: second });
  });
});

describe('productsReducer aborted requests', () => {
  const aborted = new DOMException('Aborted', 'AbortError');

  it('goes back to idle when the current request is aborted', () => {
    const loading = productsReducer(initialProductsState, loadProducts.pending('first'));

    const state = productsReducer(loading, loadProducts.rejected(aborted, 'first'));

    expect(state.status).toBe('idle');
    expect(state.error).toBeNull();
  });

  it('keeps loading when an older request is aborted after a newer one started', () => {
    const afterFirst = productsReducer(initialProductsState, loadProducts.pending('first'));
    const afterSecond = productsReducer(afterFirst, loadProducts.pending('second'));

    const state = productsReducer(afterSecond, loadProducts.rejected(aborted, 'first'));

    expect(state.status).toBe('loading');
    expect(state.currentRequestId).toBe('second');
  });
});

describe('productsReducer reloading and errors', () => {
  it('replaces the previous products on a repeated load', () => {
    const loaded = productsReducer(
      initialProductsState,
      loadProducts.fulfilled([first, second], 'request-id'),
    );

    const state = productsReducer(loaded, loadProducts.fulfilled([second], 'request-id'));

    expect(state.ids).toEqual([1]);
    expect(state.items).toEqual({ 1: second });
  });

  it('stores the error message on rejected', () => {
    const state = productsReducer(
      initialProductsState,
      loadProducts.rejected(new Error('Network down'), 'request-id'),
    );

    expect(state.status).toBe('failed');
    expect(state.error).toBe('Network down');
  });

  it('falls back to a generic message when the error has none', () => {
    const state = productsReducer(initialProductsState, {
      type: loadProducts.rejected.type,
      error: {},
      meta: { aborted: false },
    });

    expect(state.error).toBe('Unknown error');
  });
});

const makeStore = () => configureStore({ reducer: { products: productsReducer } });

describe('loadProducts thunk', () => {
  it('loads products from the API into the store', async () => {
    stubFetch(jsonResponse([first, second]));
    const store = makeStore();

    await store.dispatch(loadProducts());

    expect(selectProductsStatus(store.getState())).toBe('succeeded');
    expect(selectProductIds(store.getState())).toEqual([3, 1]);
  });

  it('marks the load as failed when the request fails', async () => {
    stubFetch(jsonResponse({}, 500));
    const store = makeStore();

    await store.dispatch(loadProducts());

    expect(selectProductsStatus(store.getState())).toBe('failed');
    expect(selectProductsError(store.getState())).toBe('Products request failed with status 500');
  });

  it('returns to idle when the only request is aborted', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'));
            });
          }),
      ),
    );
    const store = makeStore();

    const request = store.dispatch(loadProducts());
    request.abort();
    await request;

    expect(selectProductsStatus(store.getState())).toBe('idle');
    expect(selectProductsError(store.getState())).toBeNull();
  });
});

describe('products selectors', () => {
  const state = {
    products: productsReducer(initialProductsState, loadProducts.fulfilled([first], 'request-id')),
  };

  it('selectProductById returns the product or undefined', () => {
    expect(selectProductById(state, 3)).toEqual(first);
    expect(selectProductById(state, 99)).toBeUndefined();
  });
});
