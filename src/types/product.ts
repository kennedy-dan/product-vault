// src/types/product.ts

export interface Product {
  id: string;
  name: string;
  price: number;
  photoUri: string | null;
  createdAt: string;
}

export interface ProductState {
  items: Product[];
  maxLimit: number;
  limitReached: boolean;
}
