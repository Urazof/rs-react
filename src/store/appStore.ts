import { loadCart, persistCart } from './cartStorage';
import { createAppStore } from './store';

export const appStore = createAppStore({ cart: loadCart(localStorage) });
persistCart(appStore, localStorage);
