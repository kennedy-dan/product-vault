// src/store/slices/productSlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product, ProductState } from '../../types/product';

const MAX_LIMIT = 5;

const initialState: ProductState = {
  items: [],
  maxLimit: MAX_LIMIT,
  limitReached: false,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    addProduct: (state, action: PayloadAction<Product>) => {
      if (state.items.length < MAX_LIMIT) {
        state.items.push(action.payload);
        state.limitReached = state.items.length === MAX_LIMIT;
      }
    },
    removeProduct: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((p) => p.id !== action.payload);
      state.limitReached = state.items.length === MAX_LIMIT;
    },
    updateProduct: (state, action: PayloadAction<Product>) => {
      const index = state.items.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    dismissLimitNotification: (state) => {
      // Can be used to reset UI notification without changing data
    },
  },
});

export const { addProduct, removeProduct, updateProduct, dismissLimitNotification } =
  productSlice.actions;

export default productSlice.reducer;
