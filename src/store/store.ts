import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { cartReducer } from './cartSlice';
import { loadCart, persistCart } from './cartStorage';
import { productsReducer } from './productsSlice';

const rootReducer = combineReducers({
  cart: cartReducer,
  products: productsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];

export const store = createAppStore({ cart: loadCart(localStorage) });
persistCart(store, localStorage);
