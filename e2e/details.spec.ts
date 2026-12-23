// Details: nothing is selected on the first load, a card opens beside the list and closes keeping page and search.
import { expect, test } from './support/test.ts';

test.describe('details', () => {
  test('shows no card on the first load', async ({ catalog }) => {
    await catalog.open('/?page=1');

    await expect(catalog.character('Rick Sanchez')).toBeVisible();
    await expect(catalog.details).toBeHidden();
  });

  test('opens a card next to the list and closes it keeping page and search', async ({
    catalog,
  }) => {
    await catalog.open('/?search=smith&page=2');

    await catalog.openCharacter('Jerry Smith');

    await catalog.expectUrl('/details/5?search=smith&page=2');
    await expect(catalog.details.getByRole('heading', { name: 'Jerry Smith' })).toBeVisible();
    await expect(catalog.character('Beth Smith')).toBeVisible();

    await catalog.closeDetails();

    await expect(catalog.details).toBeHidden();
    await catalog.expectUrl('/?search=smith&page=2');
    await expect(catalog.character('Beth Smith')).toBeVisible();
  });

  test('shows an error in place of the card and keeps the list', async ({ page, catalog }) => {
    await catalog.open('/details/999?page=1');

    await expect(page.getByRole('alert')).toContainText('Character not found');
    await expect(catalog.character('Rick Sanchez')).toBeVisible();
  });
});
