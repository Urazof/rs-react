import type { Locator, Page } from '@playwright/test';

export class ShopPage {
  readonly summary: Locator;
  readonly themeToggle: Locator;

  constructor(readonly page: Page) {
    this.summary = page.getByRole('region', { name: 'Cart summary' });
    this.themeToggle = page.getByRole('button', { name: 'Dark theme' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async openCart(): Promise<void> {
    await this.page.getByRole('link', { name: 'Cart' }).click();
  }

  async openCatalog(): Promise<void> {
    await this.page.getByRole('link', { name: 'Catalog' }).click();
  }

  card(title: string): Locator {
    return this.page.getByRole('article', { name: title });
  }

  quantityOf(title: string): Locator {
    return this.card(title).getByRole('status');
  }

  async addToCart(title: string): Promise<void> {
    await this.card(title).getByRole('button', { name: 'Add to cart' }).click();
  }

  async increase(title: string): Promise<void> {
    await this.page.getByRole('button', { name: `Increase quantity of ${title}` }).click();
  }

  async decrease(title: string): Promise<void> {
    await this.page.getByRole('button', { name: `Decrease quantity of ${title}` }).click();
  }

  async remove(title: string): Promise<void> {
    await this.page.getByRole('button', { name: `Remove ${title}` }).click();
  }
}
