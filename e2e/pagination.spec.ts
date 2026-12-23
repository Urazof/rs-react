// Pagination: the page is always in the URL and always matches what is shown.
import { expect, test } from './support/test.ts';

test.describe('pagination', () => {
  test('adds page=1 to the address and shows the first page', async ({ page, catalog }) => {
    await catalog.open('/');

    await expect(catalog.character('Rick Sanchez')).toBeVisible();
    await expect(catalog.character('Morty Smith')).toBeVisible();
    await expect(page).toHaveURL(/\/\?page=1$/u);
  });

  test('moves to another page and keeps it in the URL', async ({ page, catalog }) => {
    await catalog.open('/?page=1');

    await catalog.pageLink(2).click();

    await expect(catalog.character('Summer Smith')).toBeVisible();
    await expect(catalog.character('Rick Sanchez')).toBeHidden();
    await expect(page).toHaveURL(/\/\?page=2$/u);
    await expect(catalog.pageLink(2)).toHaveAttribute('aria-current', 'page');
  });
});
