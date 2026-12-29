import { test as base } from '@playwright/test';
import { mockShopApi } from './mockApi';
import { ShopPage } from './ShopPage';

export const test = base.extend<{ shop: ShopPage }>({
  shop: async ({ page }, provide) => {
    await mockShopApi(page);
    await provide(new ShopPage(page));
  },
});

export { expect } from '@playwright/test';
