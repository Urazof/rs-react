import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export const MAX_QUANTITY = 99;

export type CartState = {
  quantities: Record<number, number>;
};

export type WithCart = { cart: CartState };

export const initialCartState: CartState = { quantities: {} };

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    itemAdded(state, action: PayloadAction<number>) {
      const id = action.payload;
      const current = state.quantities[id] ?? 0;
      state.quantities[id] = Math.min(current + 1, MAX_QUANTITY);
    },
    itemRemoved(state, action: PayloadAction<number>) {
      delete state.quantities[action.payload];
    },
    quantityChanged(state, action: PayloadAction<{ id: number; quantity: number }>) {
      const { id, quantity } = action.payload;
      if (!Number.isInteger(quantity)) {
        return;
      }
      if (quantity < 1) {
        delete state.quantities[id];
        return;
      }
      state.quantities[id] = Math.min(quantity, MAX_QUANTITY);
    },
  },
});

export const { itemAdded, itemRemoved, quantityChanged } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

export const selectQuantityById = (state: WithCart, id: number): number =>
  state.cart.quantities[id] ?? 0;

export const selectQuantities = (state: WithCart): Record<number, number> => state.cart.quantities;

export const selectCartCount = (state: WithCart): number =>
  Object.values(state.cart.quantities).reduce((sum, quantity) => sum + quantity, 0);
