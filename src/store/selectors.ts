import { createSelector } from '@reduxjs/toolkit';
import { selectQuantities, type WithCart } from './cartSlice';
import { selectProductItems, selectProductsStatus, type WithProducts } from './productsSlice';

export const selectCartTotalCents = createSelector(
  [selectQuantities, selectProductItems],
  (quantities, items): number => {
    let total = 0;
    for (const [key, quantity] of Object.entries(quantities)) {
      const product = items[Number(key)];
      if (product) {
        total += Math.round(product.price * 100) * quantity;
      }
    }
    return total;
  },
);

export const selectDisplayTotalCents = (state: WithCart & WithProducts): number | null =>
  selectProductsStatus(state) === 'succeeded' ? selectCartTotalCents(state) : null;
