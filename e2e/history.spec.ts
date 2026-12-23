// Reload and the back button: the address alone restores the same screen.
import { expect, test } from './support/test.ts';

test.describe('history', () => {
  test('restores the list and the card after a reload on a nested address', async ({
    page,
    catalog,
  }) => {
    await catalog.open('/details/2?search=smith&page=1');
    await expect(catalog.details.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();

    await page.reload();

    await expect(catalog.details.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();
    await expect(catalog.character('Summer Smith')).toBeVisible();
    await expect(catalog.searchBox).toHaveValue('smith');
  });

  test('the back button closes the card and then returns to the previous page', async ({
    page,
    catalog,
  }) => {
    await catalog.open('/?page=1');
    await catalog.pageLink(2).click();
    await expect(catalog.character('Summer Smith')).toBeVisible();
    await catalog.openCharacter('Summer Smith');

    await page.goBack();

    await expect(catalog.details).toBeHidden();
    await catalog.expectUrl('/?page=2');

    await page.goBack();

    await catalog.expectUrl('/?page=1');
    await expect(catalog.character('Rick Sanchez')).toBeVisible();
  });

  test('the back button restores the previous search in the field', async ({ page, catalog }) => {
    await catalog.open('/?search=rick&page=1');
    await catalog.search('morty');
    await expect(catalog.character('Morty Smith')).toBeVisible();

    await page.goBack();

    await expect(catalog.searchBox).toHaveValue('rick');
  });
});
