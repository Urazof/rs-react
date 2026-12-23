// Search: the query is in the URL, the page resets to 1 and an empty result shows a message.
import { expect, test } from './support/test.ts';

test.describe('search', () => {
  test('filters the list, puts the search in the URL and resets the page', async ({
    page,
    catalog,
  }) => {
    await catalog.open('/?page=2');

    await catalog.search('rick');

    await expect(page).toHaveURL(/\/\?search=rick&page=1$/u);
    await expect(catalog.character('Rick Sanchez')).toBeVisible();
    await expect(catalog.character('Rick Prime')).toBeVisible();
    await expect(catalog.character('Morty Smith')).toBeHidden();
  });

  test('keeps the search when moving between pages', async ({ page, catalog }) => {
    await catalog.open('/?search=smith&page=1');

    await catalog.pageLink(2).click();

    await expect(page).toHaveURL(/\/\?search=smith&page=2$/u);
    await expect(catalog.character('Jerry Smith')).toBeVisible();
  });

  test('shows a message when nothing is found', async ({ page, catalog }) => {
    await catalog.open('/');

    await catalog.search('zzzz');

    await expect(page.getByText('No characters found.')).toBeVisible();
  });

  test('offers a way back from a page that does not exist', async ({ page, catalog }) => {
    await catalog.open('/?page=999');

    await page.getByRole('link', { name: 'Back to the first page' }).click();

    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(catalog.character('Rick Sanchez')).toBeVisible();
  });
});
