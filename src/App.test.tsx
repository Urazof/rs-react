import { screen, within } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { jsonResponse, makeProduct, stubFetch } from './test/fixtures';
import { renderWithProviders } from './test/renderWithProviders';

const products = [
  makeProduct({ id: 1, title: 'Backpack', price: 10 }),
  makeProduct({ id: 2, title: 'Shirt', price: 5.5 }),
];

function renderApp(route = '/') {
  stubFetch(jsonResponse(products));
  return renderWithProviders(
    <StrictMode>
      <App />
    </StrictMode>,
    { route },
  );
}

describe('App routing', () => {
  it('loads and shows the catalog on the home page, also in StrictMode', async () => {
    renderApp();

    expect(screen.getByText('Loading products...')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Shirt' })).toBeInTheDocument();
  });

  it('shows the cart page on /cart', async () => {
    renderApp('/cart');

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(await screen.findByText(/your cart is empty/iu)).toBeInTheDocument();
  });

  it('shows the 404 page for an unknown route', () => {
    renderApp('/nope');

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the catalog' })).toHaveAttribute('href', '/');
  });
});

describe('App cart across navigation', () => {
  it('keeps the cart summary and the cart content when navigating between pages', async () => {
    const { user } = renderApp();
    const card = await screen.findByRole('article', { name: 'Backpack' });

    await user.click(within(card).getByRole('button', { name: 'Add to cart' }));
    await user.click(within(card).getByRole('button', { name: 'Increase quantity of Backpack' }));
    const summary = screen.getByRole('region', { name: 'Cart summary' });
    expect(summary).toHaveTextContent('Items: 2');
    expect(summary).toHaveTextContent('Total: $20.00');

    await user.click(screen.getByRole('link', { name: 'Cart' }));

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Cart summary' })).toHaveTextContent('Items: 2');
    expect(screen.getByText('Backpack')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Backpack' }));

    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Cart summary' })).toHaveTextContent('Items: 0');
  });
});
