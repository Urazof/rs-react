import { createSelector } from '@reduxjs/toolkit';
import { selectQuantities } from './cartSlice';
import { selectProductItems } from './productsSlice';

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
