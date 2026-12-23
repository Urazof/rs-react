// Page object: the actions and locators of the catalog, so specs read as user scenarios and selectors live in one place.
import { expect, type Locator, type Page } from '@playwright/test';

export class CatalogPage {
  readonly searchBox: Locator;
  readonly details: Locator;

  constructor(private readonly page: Page) {
    this.searchBox = page.getByRole('searchbox', { name: 'Search' });
    this.details = page.getByRole('article', { name: 'Character details' });
  }

  async open(path = '/') {
    await this.page.goto(path);
  }

  character(name: string): Locator {
    return this.page.getByRole('link', { name, exact: true });
  }

  pageLink(number: number): Locator {
    return this.page
      .getByRole('navigation', { name: 'Pagination' })
      .getByRole('link', { name: String(number), exact: true });
  }

  async search(text: string) {
    await this.searchBox.fill(text);
    await this.page.getByRole('button', { name: 'Search' }).click();
  }

  async openCharacter(name: string) {
    await this.character(name).click();
    await expect(this.details).toBeVisible();
  }

  async closeDetails() {
    await this.details.getByRole('link', { name: 'Close' }).click();
  }

  // Waits until the address (path and query) is the expected one, so it does not race with the router.
  async expectUrl(pathAndQuery: string) {
    await expect(this.page).toHaveURL((url) => url.pathname + url.search === pathAndQuery);
  }
}
