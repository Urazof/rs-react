import { initialCartState, MAX_QUANTITY, type CartState, type WithCart } from './cartSlice';

export const CART_STORAGE_KEY = 'cart';

const PRODUCT_ID_PATTERN = /^[1-9]\d*$/u;

export function parseQuantities(value: unknown): Record<number, number> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }
  const quantities: Record<number, number> = {};
  for (const [key, quantity] of Object.entries(value as Record<string, unknown>)) {
    const id = Number(key);
    if (
      PRODUCT_ID_PATTERN.test(key) &&
      Number.isSafeInteger(id) &&
      typeof quantity === 'number' &&
      Number.isInteger(quantity) &&
      quantity >= 1 &&
      quantity <= MAX_QUANTITY
    ) {
      quantities[id] = quantity;
    }
  }
  return quantities;
}

export function loadCart(storage: Storage): CartState {
  try {
    const raw = storage.getItem(CART_STORAGE_KEY);
    if (raw === null) {
      return initialCartState;
    }
    return { quantities: parseQuantities(JSON.parse(raw)) };
  } catch {
    return initialCartState;
  }
}

type CartStore = {
  getState: () => WithCart;
  subscribe: (listener: () => void) => () => void;
};

function writeQuantities(storage: Storage, quantities: Record<number, number>): boolean {
  try {
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(quantities));
    return true;
  } catch {
    return false;
  }
}

export function persistCart(store: CartStore, storage: Storage): () => void {
  let previousCart = store.getState().cart;
  return store.subscribe(() => {
    const { cart } = store.getState();
    if (cart === previousCart) {
      return;
    }
    previousCart = cart;
    writeQuantities(storage, cart.quantities);
  });
}
