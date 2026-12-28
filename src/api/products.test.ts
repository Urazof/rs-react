import { describe, expect, it } from 'vitest';
import { jsonResponse, makeProduct, stubFetch } from '../test/fixtures';
import { fetchProducts } from './products';

describe('fetchProducts', () => {
  it('returns the products from the response', async () => {
    const products = [makeProduct({ id: 1 }), makeProduct({ id: 2 })];
    const fetchMock = stubFetch(jsonResponse(products));

    await expect(fetchProducts()).resolves.toEqual(products);
    expect(fetchMock).toHaveBeenCalledWith('https://fakestoreapi.com/products', {
      signal: undefined,
    });
  });

  it('passes the abort signal to fetch', async () => {
    const fetchMock = stubFetch(jsonResponse([]));
    const { signal } = new AbortController();

    await fetchProducts(signal);

    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { signal });
  });

  it('throws on a non-ok response', async () => {
    stubFetch(jsonResponse({}, 500));

    await expect(fetchProducts()).rejects.toThrow('Products request failed with status 500');
  });
});
