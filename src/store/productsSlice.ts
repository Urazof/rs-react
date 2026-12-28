import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchProducts, type Product } from '../api/products';

export type ProductsStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type ProductsState = {
  items: Record<number, Product>;
  ids: number[];
  status: ProductsStatus;
  error: string | null;
  currentRequestId: string | null;
};

export type WithProducts = { products: ProductsState };

export const initialProductsState: ProductsState = {
  items: {},
  ids: [],
  status: 'idle',
  error: null,
  currentRequestId: null,
};

export const loadProducts = createAsyncThunk('products/load', (_arg: void, { signal }) =>
  fetchProducts(signal),
);

const productsSlice = createSlice({
  name: 'products',
  initialState: initialProductsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentRequestId = null;
        state.items = {};
        state.ids = [];
        for (const product of action.payload) {
          state.items[product.id] = product;
          state.ids.push(product.id);
        }
      })
      .addCase(loadProducts.rejected, (state, action) => {
        if (action.meta.aborted) {
          if (state.currentRequestId === action.meta.requestId) {
            state.status = 'idle';
            state.currentRequestId = null;
          }
          return;
        }
        state.currentRequestId = null;
        state.status = 'failed';
        state.error = action.error.message ?? 'Unknown error';
      });
  },
});

export const productsReducer = productsSlice.reducer;

export const selectProductsStatus = (state: WithProducts): ProductsStatus => state.products.status;

export const selectProductsError = (state: WithProducts): string | null => state.products.error;

export const selectProductIds = (state: WithProducts): number[] => state.products.ids;

export const selectProductById = (state: WithProducts, id: number): Product | undefined =>
  state.products.items[id];

export const selectProductItems = (state: WithProducts): Record<number, Product> =>
  state.products.items;
