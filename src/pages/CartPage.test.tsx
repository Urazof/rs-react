import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import { makeProduct } from '../test/fixtures';
import { makeLoadedStore, renderWithProviders } from '../test/renderWithProviders';
import { CartPage } from './CartPage';

const products = [
  makeProduct({ id: 1, title: 'Backpack', price: 10 }),
  makeProduct({ id: 2, title: 'Shirt', price: 5.5 }),
];

describe('CartPage', () => {
  it('shows an empty cart message with a link to the catalog', () => {
    renderWithProviders(<CartPage />, { store: makeLoadedStore(products) });

    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the catalog' })).toHaveAttribute('href', '/');
  });

  it('shows every line with its price and the total', () => {
    renderWithProviders(<CartPage />, { store: makeLoadedStore(products, { 1: 2, 2: 1 }) });

    const lines = screen.getAllByRole('listitem');
    expect(lines).toHaveLength(2);
    expect(within(lines[0]).getByText('Backpack')).toBeInTheDocument();
    expect(within(lines[0]).getByText('$10.00 each')).toBeInTheDocument();
    expect(within(lines[0]).getByText('$20.00')).toBeInTheDocument();
    expect(screen.getByText(/^Total:/u)).toHaveTextContent('Total: $25.50');
  });

  it('removes a line', async () => {
    const store = makeLoadedStore(products, { 1: 2, 2: 1 });
    const { user } = renderWithProviders(<CartPage />, { store });

    await user.click(screen.getByRole('button', { name: 'Remove Backpack' }));

    expect(store.getState().cart.quantities).toEqual({ 2: 1 });
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('waits for the products before showing the cart', () => {
    renderWithProviders(<CartPage />, {
      store: createAppStore({ cart: { quantities: { 1: 1 } } }),
    });

    expect(screen.getByText('Loading products...')).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
});
