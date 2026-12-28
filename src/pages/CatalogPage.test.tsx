import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import { jsonResponse, makeProduct, stubFetch } from '../test/fixtures';
import { makeLoadedStore, renderWithProviders } from '../test/renderWithProviders';
import { loadProducts } from '../store/productsSlice';
import { CatalogPage } from './CatalogPage';

describe('CatalogPage', () => {
  it('lists the loaded products', () => {
    const store = makeLoadedStore([
      makeProduct({ id: 1, title: 'Backpack' }),
      makeProduct({ id: 2, title: 'Shirt' }),
    ]);
    renderWithProviders(<CatalogPage />, { store });

    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('shows a loading message before the products arrive', () => {
    renderWithProviders(<CatalogPage />, { store: createAppStore() });

    expect(screen.getByText('Loading products...')).toBeInTheDocument();
  });

  it('shows the error and retries the request', async () => {
    const store = createAppStore();
    stubFetch(jsonResponse({}, 500));
    await store.dispatch(loadProducts());
    const { user } = renderWithProviders(<CatalogPage />, { store });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not load products: Products request failed with status 500',
    );

    stubFetch(jsonResponse([makeProduct({ id: 1, title: 'Backpack' })]));
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
  });
});
