export type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
};

const PRODUCTS_URL = 'https://fakestoreapi.com/products';

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL, { signal });
  if (!response.ok) {
    throw new Error(`Products request failed with status ${response.status}`);
  }
  return (await response.json()) as Product[];
}
