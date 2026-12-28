import type { Page } from '@playwright/test';

export const products = [
  {
    id: 1,
    title: 'Backpack',
    price: 109.95,
    description: 'A backpack',
    category: 'bags',
    image: 'https://images.test/1.png',
  },
  {
    id: 2,
    title: 'Slim T-Shirt',
    price: 22.3,
    description: 'A t-shirt',
    category: 'clothes',
    image: 'https://images.test/2.png',
  },
  {
    id: 3,
    title: 'Cotton Jacket',
    price: 55.99,
    description: 'A jacket',
    category: 'clothes',
    image: 'https://images.test/3.png',
  },
];

const PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

const CORS_HEADERS = { 'access-control-allow-origin': '*' };

export async function mockShopApi(page: Page): Promise<void> {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({ json: products, headers: CORS_HEADERS }),
  );
  await page.route('https://images.test/**', (route) =>
    route.fulfill({ contentType: 'image/png', body: PIXEL_PNG, headers: CORS_HEADERS }),
  );
}
