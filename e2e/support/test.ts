// The spec entry point: every test gets the mocked API and a CatalogPage.
import { test as base } from '@playwright/test';
import { CatalogPage } from './CatalogPage.ts';
import { mockApi } from './mockApi.ts';

export const test = base.extend<{ catalog: CatalogPage }>({
  catalog: async ({ page }, provide) => {
    await mockApi(page);
    await provide(new CatalogPage(page));
  },
});

export { expect } from '@playwright/test';
