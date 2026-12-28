import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import { makeProduct } from '../test/fixtures';
import { makeLoadedStore, renderWithProviders } from '../test/renderWithProviders';
import { CartSummary } from './CartSummary';

describe('CartSummary', () => {
  it('shows the item count and the total', () => {
    const store = makeLoadedStore(
      [makeProduct({ id: 1, price: 10 }), makeProduct({ id: 2, price: 2.5 })],
      { 1: 2, 2: 1 },
    );
    renderWithProviders(<CartSummary />, { store });

    const summary = screen.getByRole('region', { name: 'Cart summary' });
    expect(summary).toHaveTextContent('Items: 3');
    expect(summary).toHaveTextContent('Total: $22.50');
  });

  it('shows a placeholder instead of the total while products are loading', () => {
    const store = createAppStore({ cart: { quantities: { 1: 2 } } });
    renderWithProviders(<CartSummary />, { store });

    const summary = screen.getByRole('region', { name: 'Cart summary' });
    expect(summary).toHaveTextContent('Items: 2');
    expect(summary).toHaveTextContent('Total: …');
  });
});
