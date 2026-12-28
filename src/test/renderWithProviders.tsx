import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import type { Product } from '../api/products';
import { initialProductsState, loadProducts, productsReducer } from '../store/productsSlice';
import { createAppStore, type AppStore } from '../store/store';
import { ThemeProvider } from '../theme/ThemeProvider';

export function makeLoadedStore(
  products: Product[],
  quantities: Record<number, number> = {},
): AppStore {
  const loaded = productsReducer(
    initialProductsState,
    loadProducts.fulfilled(products, 'request-id'),
  );
  return createAppStore({ products: loaded, cart: { quantities } });
}

type RenderOptions = {
  store?: AppStore;
  route?: string;
};

export function renderWithProviders(
  ui: ReactElement,
  { store = createAppStore(), route = '/' }: RenderOptions = {},
) {
  const user = userEvent.setup();
  const result = render(
    <Provider store={store}>
      <ThemeProvider>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </ThemeProvider>
    </Provider>,
  );
  return { store, user, ...result };
}
